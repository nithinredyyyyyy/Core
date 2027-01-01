import type {PagesFunction} from "@cloudflare/workers-types";
import type {Env} from "../../../../_utils";
import {errorResponse,jsonResponse,requireAuth} from "../../../../_utils";
import {requireStage} from "../../../../validation";
import {skySmashOutcome} from "../../../../../src/lib/seeding/smash";
import {stageKey} from "../../../../../src/lib/seeding/formatProgression";
import type {MatchResult} from "../../../../../src/lib/seeding/types";

export const onRequestPost:PagesFunction<Env>=async({request,params,env})=>{
  const user=await requireAuth(request,env);if(user instanceof Response)return user;
  const id=params.id as string;
  if(id!=="skyesports-championship-2026")return errorResponse("No verified Smash Rule configured",404);
  try{
    const body=await request.json() as {stage_id?:string};
    if(!body.stage_id)return errorResponse("Stage is required",400);
    const stage=await requireStage(env,id,body.stage_id);if(!stage.ok)return stage.response;
    if(stageKey(String(stage.stage.stage_name))!=="grand finals")return errorResponse("Smash Rule is configured for Grand Finals only",400);
    const seeds=await env.DB.prepare("SELECT s.team_id,t.name FROM tournament_seeds s JOIN teams t ON t.id=s.team_id WHERE s.tournament_id=? AND s.stage_id=?").bind(id,body.stage_id).all<{team_id:string;name:string}>();
    const rows=await env.DB.prepare("SELECT mr.*,m.stage_id,m.group_id,m.match_number,m.date AS match_date FROM matches m JOIN match_results mr ON mr.match_id=m.id WHERE m.tournament_id=? AND m.stage_id=? AND m.published=1 AND m.status='completed' AND mr.status='published'").bind(id,body.stage_id).all<MatchResult>();
    const outcome=skySmashOutcome(body.stage_id,rows.results,seeds.results.map(s=>s.team_id));
    return jsonResponse({preview:true,outcome:{...outcome,championName:seeds.results.find(s=>s.team_id===outcome.champion)?.name,eligibleNames:seeds.results.filter(s=>outcome.eligible.includes(s.team_id)).map(s=>s.name)}});
  }catch(error){console.error("Smash preview:",error);return errorResponse("Smash preview unavailable",500);}
};
