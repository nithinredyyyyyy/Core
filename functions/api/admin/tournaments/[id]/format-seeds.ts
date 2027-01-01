import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../../../_utils";
import { errorResponse, generateId, jsonResponse, requireAuth } from "../../../../_utils";
import { planDestinationSeeds, resolveSkyInitialField, skyInitialNames, stageKey, type ExistingSeed } from "../../../../../src/lib/seeding/formatProgression";

export const onRequestPost: PagesFunction<Env> = async ({request, env, params}) => {
  const user=await requireAuth(request,env);
  if(user instanceof Response) return user;
  const tournamentId=params.id as string;
  if(tournamentId!=="skyesports-championship-2026") return errorResponse("No verified direct-entry seed preset for this edition",404);
  try{
    const body=await request.json() as {preview?:boolean;expected_preview?:string};
    const db=env.DB;
    const tournament=await db.prepare("SELECT id FROM tournaments WHERE id=?").bind(tournamentId).first();
    if(!tournament) return errorResponse("Tournament not found",404);
    const stages=await db.prepare("SELECT id,stage_name FROM tournament_stages WHERE tournament_id=? ORDER BY display_order").bind(tournamentId).all<{id:string;stage_name:string}>();
    const names=skyInitialNames();
    const candidates=await db.prepare("SELECT id,name FROM teams WHERE published=1 AND LOWER(TRIM(name)) IN ("+names.map(()=>"?").join(",")+")").bind(...names).all<{id:string;name:string}>();
    const field=resolveSkyInitialField(candidates.results);
    const blockers=[...field.missing];
    const seed_plans:{stage:string;stage_id:string;seeds:ExistingSeed[]}[]=[];
    for(const entry of field.fields){
      const matches=stages.results.filter(stage=>stageKey(stage.stage_name)===stageKey(entry.stage));
      if(matches.length!==1){blockers.push("Missing or ambiguous stage: "+entry.stage);continue;}
      const stageId=matches[0].id;
      const existing=await db.prepare("SELECT team_id,seed_number,group_id FROM tournament_seeds WHERE tournament_id=? AND stage_id=? ORDER BY seed_number").bind(tournamentId,stageId).all<ExistingSeed>();
      if(entry.teams.length!==entry.expected) continue;
      const roster=new Set(entry.teams.map(team=>team.id));
      if(stageKey(entry.stage)==="gauntlet"){
        // The completed Gauntlet has already been scored. A setup must match
        // its actual published team identities rather than inventing players.
        const scored=await db.prepare("SELECT mr.team_id,COUNT(DISTINCT m.id) AS played FROM matches m JOIN match_results mr ON mr.match_id=m.id WHERE m.tournament_id=? AND m.stage_id=? AND m.published=1 AND m.status='completed' AND mr.status='published' GROUP BY mr.team_id").bind(tournamentId,stageId).all<{team_id:string;played:number}>();
        if(scored.results.length!==16 || scored.results.some(row=>row.played!==24||!roster.has(row.team_id)) || existing.results.some(seed=>!roster.has(seed.team_id))){blockers.push("Gauntlet seeds do not match the complete verified published field");continue;}
      } else {
        // Previously recorded transfers may already occupy some Vanguard
        // slots, but no unrelated team may be silently retained.
        const transfers=await db.prepare("SELECT team_id FROM tournament_advancement WHERE tournament_id=? AND to_stage_id=?").bind(tournamentId,stageId).all<{team_id:string}>();
        const accepted=new Set([...roster,...transfers.results.map(row=>row.team_id)]);
        if(existing.results.some(seed=>!accepted.has(seed.team_id))){blockers.push("Existing Vanguard seeds require manual reconciliation");continue;}
      }
      const qualifiers=entry.teams.map((team,i)=>({team_id:team.id,team_name:team.name,rank:i+1,points:0}));
      try{
        const seeds=planDestinationSeeds(existing.results,qualifiers,16);
        if(stageKey(entry.stage)==="vanguard" && seeds.length && await db.prepare("SELECT id FROM matches WHERE tournament_id=? AND stage_id=? AND (published=1 OR status IN ('live','completed')) LIMIT 1").bind(tournamentId,stageId).first()){blockers.push("Vanguard has started; review existing seeds manually");continue;}
        seed_plans.push({stage:entry.stage,stage_id:stageId,seeds});
      }catch(error){blockers.push(error instanceof Error?error.message:"Invalid seed plan");}
    }
    const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(JSON.stringify({field,blockers,seed_plans})));
    const revision=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("");
    if(body.preview) return jsonResponse({preview:true,fields:field.fields,blockers,seed_plans,preview_revision:revision});
    if(blockers.length || body.expected_preview!==revision) return errorResponse("Resolve missing identities and review the current seed preview first",409);
    const migration=await db.prepare("SELECT name FROM sqlite_master WHERE type=? AND name=?").bind("index","idx_tournament_stage_seed_slot_ungrouped").first();
    if(!migration) return errorResponse("Seed setup requires migration 0008",409);
    const now=Math.floor(Date.now()/1000);
    const writes=seed_plans.flatMap(plan=>plan.seeds.map(seed=>db.prepare("INSERT INTO tournament_seeds(id,tournament_id,stage_id,team_id,group_id,seed_number,created_at,updated_at,created_by,updated_by) VALUES (?,?,?,?,NULL,?,?,?,?,?)").bind(generateId(),tournamentId,plan.stage_id,seed.team_id,seed.seed_number,now,now,user.id,user.id)));
    if(writes.length){
      writes.push(db.prepare("INSERT INTO audit_logs(id,entity_type,entity_id,action,new_values,user_id) VALUES (?,'tournament_seeds',?,'verified_format_initial_seeds',?,?)").bind(generateId(),tournamentId,JSON.stringify(seed_plans),user.id));
      await db.batch(writes);
    }
    return jsonResponse({success:true,seeded_count:seed_plans.reduce((n,p)=>n+p.seeds.length,0)});
  }catch(error){console.error("Verified seed setup:",error);return errorResponse("Failed to compute verified seed setup",500);}
};
