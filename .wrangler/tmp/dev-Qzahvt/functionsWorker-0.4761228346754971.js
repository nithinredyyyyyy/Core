var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// ../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/_internal/utils.mjs
// @__NO_SIDE_EFFECTS__
function createNotImplementedError(name) {
  return new Error(`[unenv] ${name} is not implemented yet!`);
}
__name(createNotImplementedError, "createNotImplementedError");
// @__NO_SIDE_EFFECTS__
function notImplemented(name) {
  const fn = /* @__PURE__ */ __name(() => {
    throw /* @__PURE__ */ createNotImplementedError(name);
  }, "fn");
  return Object.assign(fn, { __unenv__: true });
}
__name(notImplemented, "notImplemented");
// @__NO_SIDE_EFFECTS__
function notImplementedClass(name) {
  return class {
    __unenv__ = true;
    constructor() {
      throw new Error(`[unenv] ${name} is not implemented yet!`);
    }
  };
}
__name(notImplementedClass, "notImplementedClass");

// ../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/internal/perf_hooks/performance.mjs
var _timeOrigin = globalThis.performance?.timeOrigin ?? Date.now();
var _performanceNow = globalThis.performance?.now ? globalThis.performance.now.bind(globalThis.performance) : () => Date.now() - _timeOrigin;
var nodeTiming = {
  name: "node",
  entryType: "node",
  startTime: 0,
  duration: 0,
  nodeStart: 0,
  v8Start: 0,
  bootstrapComplete: 0,
  environment: 0,
  loopStart: 0,
  loopExit: 0,
  idleTime: 0,
  uvMetricsInfo: {
    loopCount: 0,
    events: 0,
    eventsWaiting: 0
  },
  detail: void 0,
  toJSON() {
    return this;
  }
};
var PerformanceEntry = class {
  static {
    __name(this, "PerformanceEntry");
  }
  __unenv__ = true;
  detail;
  entryType = "event";
  name;
  startTime;
  constructor(name, options) {
    this.name = name;
    this.startTime = options?.startTime || _performanceNow();
    this.detail = options?.detail;
  }
  get duration() {
    return _performanceNow() - this.startTime;
  }
  toJSON() {
    return {
      name: this.name,
      entryType: this.entryType,
      startTime: this.startTime,
      duration: this.duration,
      detail: this.detail
    };
  }
};
var PerformanceMark = class PerformanceMark2 extends PerformanceEntry {
  static {
    __name(this, "PerformanceMark");
  }
  entryType = "mark";
  constructor() {
    super(...arguments);
  }
  get duration() {
    return 0;
  }
};
var PerformanceMeasure = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceMeasure");
  }
  entryType = "measure";
};
var PerformanceResourceTiming = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceResourceTiming");
  }
  entryType = "resource";
  serverTiming = [];
  connectEnd = 0;
  connectStart = 0;
  decodedBodySize = 0;
  domainLookupEnd = 0;
  domainLookupStart = 0;
  encodedBodySize = 0;
  fetchStart = 0;
  initiatorType = "";
  name = "";
  nextHopProtocol = "";
  redirectEnd = 0;
  redirectStart = 0;
  requestStart = 0;
  responseEnd = 0;
  responseStart = 0;
  secureConnectionStart = 0;
  startTime = 0;
  transferSize = 0;
  workerStart = 0;
  responseStatus = 0;
};
var PerformanceObserverEntryList = class {
  static {
    __name(this, "PerformanceObserverEntryList");
  }
  __unenv__ = true;
  getEntries() {
    return [];
  }
  getEntriesByName(_name, _type) {
    return [];
  }
  getEntriesByType(type) {
    return [];
  }
};
var Performance = class {
  static {
    __name(this, "Performance");
  }
  __unenv__ = true;
  timeOrigin = _timeOrigin;
  eventCounts = /* @__PURE__ */ new Map();
  _entries = [];
  _resourceTimingBufferSize = 0;
  navigation = void 0;
  timing = void 0;
  timerify(_fn, _options) {
    throw createNotImplementedError("Performance.timerify");
  }
  get nodeTiming() {
    return nodeTiming;
  }
  eventLoopUtilization() {
    return {};
  }
  markResourceTiming() {
    return new PerformanceResourceTiming("");
  }
  onresourcetimingbufferfull = null;
  now() {
    if (this.timeOrigin === _timeOrigin) {
      return _performanceNow();
    }
    return Date.now() - this.timeOrigin;
  }
  clearMarks(markName) {
    this._entries = markName ? this._entries.filter((e) => e.name !== markName) : this._entries.filter((e) => e.entryType !== "mark");
  }
  clearMeasures(measureName) {
    this._entries = measureName ? this._entries.filter((e) => e.name !== measureName) : this._entries.filter((e) => e.entryType !== "measure");
  }
  clearResourceTimings() {
    this._entries = this._entries.filter((e) => e.entryType !== "resource" || e.entryType !== "navigation");
  }
  getEntries() {
    return this._entries;
  }
  getEntriesByName(name, type) {
    return this._entries.filter((e) => e.name === name && (!type || e.entryType === type));
  }
  getEntriesByType(type) {
    return this._entries.filter((e) => e.entryType === type);
  }
  mark(name, options) {
    const entry = new PerformanceMark(name, options);
    this._entries.push(entry);
    return entry;
  }
  measure(measureName, startOrMeasureOptions, endMark) {
    let start;
    let end;
    if (typeof startOrMeasureOptions === "string") {
      start = this.getEntriesByName(startOrMeasureOptions, "mark")[0]?.startTime;
      end = this.getEntriesByName(endMark, "mark")[0]?.startTime;
    } else {
      start = Number.parseFloat(startOrMeasureOptions?.start) || this.now();
      end = Number.parseFloat(startOrMeasureOptions?.end) || this.now();
    }
    const entry = new PerformanceMeasure(measureName, {
      startTime: start,
      detail: {
        start,
        end
      }
    });
    this._entries.push(entry);
    return entry;
  }
  setResourceTimingBufferSize(maxSize) {
    this._resourceTimingBufferSize = maxSize;
  }
  addEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.addEventListener");
  }
  removeEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.removeEventListener");
  }
  dispatchEvent(event) {
    throw createNotImplementedError("Performance.dispatchEvent");
  }
  toJSON() {
    return this;
  }
};
var PerformanceObserver = class {
  static {
    __name(this, "PerformanceObserver");
  }
  __unenv__ = true;
  static supportedEntryTypes = [];
  _callback = null;
  constructor(callback) {
    this._callback = callback;
  }
  takeRecords() {
    return [];
  }
  disconnect() {
    throw createNotImplementedError("PerformanceObserver.disconnect");
  }
  observe(options) {
    throw createNotImplementedError("PerformanceObserver.observe");
  }
  bind(fn) {
    return fn;
  }
  runInAsyncScope(fn, thisArg, ...args) {
    return fn.call(thisArg, ...args);
  }
  asyncId() {
    return 0;
  }
  triggerAsyncId() {
    return 0;
  }
  emitDestroy() {
    return this;
  }
};
var performance = globalThis.performance && "addEventListener" in globalThis.performance ? globalThis.performance : new Performance();

// ../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/@cloudflare/unenv-preset/dist/runtime/polyfill/performance.mjs
if (!("__unenv__" in performance)) {
  const proto = Performance.prototype;
  for (const key of Object.getOwnPropertyNames(proto)) {
    if (key !== "constructor" && !(key in performance)) {
      const desc = Object.getOwnPropertyDescriptor(proto, key);
      if (desc) {
        Object.defineProperty(performance, key, desc);
      }
    }
  }
}
globalThis.performance = performance;
globalThis.Performance = Performance;
globalThis.PerformanceEntry = PerformanceEntry;
globalThis.PerformanceMark = PerformanceMark;
globalThis.PerformanceMeasure = PerformanceMeasure;
globalThis.PerformanceObserver = PerformanceObserver;
globalThis.PerformanceObserverEntryList = PerformanceObserverEntryList;
globalThis.PerformanceResourceTiming = PerformanceResourceTiming;

// ../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/console.mjs
import { Writable } from "node:stream";

// ../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/mock/noop.mjs
var noop_default = Object.assign(() => {
}, { __unenv__: true });

// ../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/console.mjs
var _console = globalThis.console;
var _ignoreErrors = true;
var _stderr = new Writable();
var _stdout = new Writable();
var log = _console?.log ?? noop_default;
var info = _console?.info ?? log;
var trace = _console?.trace ?? info;
var debug = _console?.debug ?? log;
var table = _console?.table ?? log;
var error = _console?.error ?? log;
var warn = _console?.warn ?? error;
var createTask = _console?.createTask ?? /* @__PURE__ */ notImplemented("console.createTask");
var clear = _console?.clear ?? noop_default;
var count = _console?.count ?? noop_default;
var countReset = _console?.countReset ?? noop_default;
var dir = _console?.dir ?? noop_default;
var dirxml = _console?.dirxml ?? noop_default;
var group = _console?.group ?? noop_default;
var groupEnd = _console?.groupEnd ?? noop_default;
var groupCollapsed = _console?.groupCollapsed ?? noop_default;
var profile = _console?.profile ?? noop_default;
var profileEnd = _console?.profileEnd ?? noop_default;
var time = _console?.time ?? noop_default;
var timeEnd = _console?.timeEnd ?? noop_default;
var timeLog = _console?.timeLog ?? noop_default;
var timeStamp = _console?.timeStamp ?? noop_default;
var Console = _console?.Console ?? /* @__PURE__ */ notImplementedClass("console.Console");
var _times = /* @__PURE__ */ new Map();
var _stdoutErrorHandler = noop_default;
var _stderrErrorHandler = noop_default;

// ../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/@cloudflare/unenv-preset/dist/runtime/node/console.mjs
var workerdConsole = globalThis["console"];
var {
  assert,
  clear: clear2,
  // @ts-expect-error undocumented public API
  context,
  count: count2,
  countReset: countReset2,
  // @ts-expect-error undocumented public API
  createTask: createTask2,
  debug: debug2,
  dir: dir2,
  dirxml: dirxml2,
  error: error2,
  group: group2,
  groupCollapsed: groupCollapsed2,
  groupEnd: groupEnd2,
  info: info2,
  log: log2,
  profile: profile2,
  profileEnd: profileEnd2,
  table: table2,
  time: time2,
  timeEnd: timeEnd2,
  timeLog: timeLog2,
  timeStamp: timeStamp2,
  trace: trace2,
  warn: warn2
} = workerdConsole;
Object.assign(workerdConsole, {
  Console,
  _ignoreErrors,
  _stderr,
  _stderrErrorHandler,
  _stdout,
  _stdoutErrorHandler,
  _times
});
var console_default = workerdConsole;

// ../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/_virtual_unenv_global_polyfill-@cloudflare-unenv-preset-node-console
globalThis.console = console_default;

// ../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/internal/process/hrtime.mjs
var hrtime = /* @__PURE__ */ Object.assign(/* @__PURE__ */ __name(function hrtime2(startTime) {
  const now = Date.now();
  const seconds = Math.trunc(now / 1e3);
  const nanos = now % 1e3 * 1e6;
  if (startTime) {
    let diffSeconds = seconds - startTime[0];
    let diffNanos = nanos - startTime[0];
    if (diffNanos < 0) {
      diffSeconds = diffSeconds - 1;
      diffNanos = 1e9 + diffNanos;
    }
    return [diffSeconds, diffNanos];
  }
  return [seconds, nanos];
}, "hrtime"), { bigint: /* @__PURE__ */ __name(function bigint() {
  return BigInt(Date.now() * 1e6);
}, "bigint") });

// ../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/internal/process/process.mjs
import { EventEmitter } from "node:events";

// ../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/internal/tty/read-stream.mjs
var ReadStream = class {
  static {
    __name(this, "ReadStream");
  }
  fd;
  isRaw = false;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  setRawMode(mode) {
    this.isRaw = mode;
    return this;
  }
};

// ../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/internal/tty/write-stream.mjs
var WriteStream = class {
  static {
    __name(this, "WriteStream");
  }
  fd;
  columns = 80;
  rows = 24;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  clearLine(dir4, callback) {
    callback && callback();
    return false;
  }
  clearScreenDown(callback) {
    callback && callback();
    return false;
  }
  cursorTo(x, y, callback) {
    callback && typeof callback === "function" && callback();
    return false;
  }
  moveCursor(dx, dy, callback) {
    callback && callback();
    return false;
  }
  getColorDepth(env3) {
    return 1;
  }
  hasColors(count4, env3) {
    return false;
  }
  getWindowSize() {
    return [this.columns, this.rows];
  }
  write(str, encoding, cb) {
    if (str instanceof Uint8Array) {
      str = new TextDecoder().decode(str);
    }
    try {
      console.log(str);
    } catch {
    }
    cb && typeof cb === "function" && cb();
    return false;
  }
};

// ../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/internal/process/node-version.mjs
var NODE_VERSION = "22.14.0";

// ../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/internal/process/process.mjs
var Process = class _Process2 extends EventEmitter {
  static {
    __name(this, "Process");
  }
  env;
  hrtime;
  nextTick;
  constructor(impl) {
    super();
    this.env = impl.env;
    this.hrtime = impl.hrtime;
    this.nextTick = impl.nextTick;
    for (const prop of [...Object.getOwnPropertyNames(_Process2.prototype), ...Object.getOwnPropertyNames(EventEmitter.prototype)]) {
      const value = this[prop];
      if (typeof value === "function") {
        this[prop] = value.bind(this);
      }
    }
  }
  // --- event emitter ---
  emitWarning(warning, type, code) {
    console.warn(`${code ? `[${code}] ` : ""}${type ? `${type}: ` : ""}${warning}`);
  }
  emit(...args) {
    return super.emit(...args);
  }
  listeners(eventName) {
    return super.listeners(eventName);
  }
  // --- stdio (lazy initializers) ---
  #stdin;
  #stdout;
  #stderr;
  get stdin() {
    return this.#stdin ??= new ReadStream(0);
  }
  get stdout() {
    return this.#stdout ??= new WriteStream(1);
  }
  get stderr() {
    return this.#stderr ??= new WriteStream(2);
  }
  // --- cwd ---
  #cwd = "/";
  chdir(cwd3) {
    this.#cwd = cwd3;
  }
  cwd() {
    return this.#cwd;
  }
  // --- dummy props and getters ---
  arch = "";
  platform = "";
  argv = [];
  argv0 = "";
  execArgv = [];
  execPath = "";
  title = "";
  pid = 200;
  ppid = 100;
  get version() {
    return `v${NODE_VERSION}`;
  }
  get versions() {
    return { node: NODE_VERSION };
  }
  get allowedNodeEnvironmentFlags() {
    return /* @__PURE__ */ new Set();
  }
  get sourceMapsEnabled() {
    return false;
  }
  get debugPort() {
    return 0;
  }
  get throwDeprecation() {
    return false;
  }
  get traceDeprecation() {
    return false;
  }
  get features() {
    return {};
  }
  get release() {
    return {};
  }
  get connected() {
    return false;
  }
  get config() {
    return {};
  }
  get moduleLoadList() {
    return [];
  }
  constrainedMemory() {
    return 0;
  }
  availableMemory() {
    return 0;
  }
  uptime() {
    return 0;
  }
  resourceUsage() {
    return {};
  }
  // --- noop methods ---
  ref() {
  }
  unref() {
  }
  // --- unimplemented methods ---
  umask() {
    throw createNotImplementedError("process.umask");
  }
  getBuiltinModule() {
    return void 0;
  }
  getActiveResourcesInfo() {
    throw createNotImplementedError("process.getActiveResourcesInfo");
  }
  exit() {
    throw createNotImplementedError("process.exit");
  }
  reallyExit() {
    throw createNotImplementedError("process.reallyExit");
  }
  kill() {
    throw createNotImplementedError("process.kill");
  }
  abort() {
    throw createNotImplementedError("process.abort");
  }
  dlopen() {
    throw createNotImplementedError("process.dlopen");
  }
  setSourceMapsEnabled() {
    throw createNotImplementedError("process.setSourceMapsEnabled");
  }
  loadEnvFile() {
    throw createNotImplementedError("process.loadEnvFile");
  }
  disconnect() {
    throw createNotImplementedError("process.disconnect");
  }
  cpuUsage() {
    throw createNotImplementedError("process.cpuUsage");
  }
  setUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.setUncaughtExceptionCaptureCallback");
  }
  hasUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.hasUncaughtExceptionCaptureCallback");
  }
  initgroups() {
    throw createNotImplementedError("process.initgroups");
  }
  openStdin() {
    throw createNotImplementedError("process.openStdin");
  }
  assert() {
    throw createNotImplementedError("process.assert");
  }
  binding() {
    throw createNotImplementedError("process.binding");
  }
  // --- attached interfaces ---
  permission = { has: /* @__PURE__ */ notImplemented("process.permission.has") };
  report = {
    directory: "",
    filename: "",
    signal: "SIGUSR2",
    compact: false,
    reportOnFatalError: false,
    reportOnSignal: false,
    reportOnUncaughtException: false,
    getReport: /* @__PURE__ */ notImplemented("process.report.getReport"),
    writeReport: /* @__PURE__ */ notImplemented("process.report.writeReport")
  };
  finalization = {
    register: /* @__PURE__ */ notImplemented("process.finalization.register"),
    unregister: /* @__PURE__ */ notImplemented("process.finalization.unregister"),
    registerBeforeExit: /* @__PURE__ */ notImplemented("process.finalization.registerBeforeExit")
  };
  memoryUsage = Object.assign(() => ({
    arrayBuffers: 0,
    rss: 0,
    external: 0,
    heapTotal: 0,
    heapUsed: 0
  }), { rss: /* @__PURE__ */ __name(() => 0, "rss") });
  // --- undefined props ---
  mainModule = void 0;
  domain = void 0;
  // optional
  send = void 0;
  exitCode = void 0;
  channel = void 0;
  getegid = void 0;
  geteuid = void 0;
  getgid = void 0;
  getgroups = void 0;
  getuid = void 0;
  setegid = void 0;
  seteuid = void 0;
  setgid = void 0;
  setgroups = void 0;
  setuid = void 0;
  // internals
  _events = void 0;
  _eventsCount = void 0;
  _exiting = void 0;
  _maxListeners = void 0;
  _debugEnd = void 0;
  _debugProcess = void 0;
  _fatalException = void 0;
  _getActiveHandles = void 0;
  _getActiveRequests = void 0;
  _kill = void 0;
  _preload_modules = void 0;
  _rawDebug = void 0;
  _startProfilerIdleNotifier = void 0;
  _stopProfilerIdleNotifier = void 0;
  _tickCallback = void 0;
  _disconnect = void 0;
  _handleQueue = void 0;
  _pendingMessage = void 0;
  _channel = void 0;
  _send = void 0;
  _linkedBinding = void 0;
};

// ../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/@cloudflare/unenv-preset/dist/runtime/node/process.mjs
var globalProcess = globalThis["process"];
var getBuiltinModule = globalProcess.getBuiltinModule;
var workerdProcess = getBuiltinModule("node:process");
var unenvProcess = new Process({
  env: globalProcess.env,
  hrtime,
  // `nextTick` is available from workerd process v1
  nextTick: workerdProcess.nextTick
});
var { exit, features, platform } = workerdProcess;
var {
  _channel,
  _debugEnd,
  _debugProcess,
  _disconnect,
  _events,
  _eventsCount,
  _exiting,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _handleQueue,
  _kill,
  _linkedBinding,
  _maxListeners,
  _pendingMessage,
  _preload_modules,
  _rawDebug,
  _send,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  arch,
  argv,
  argv0,
  assert: assert2,
  availableMemory,
  binding,
  channel,
  chdir,
  config,
  connected,
  constrainedMemory,
  cpuUsage,
  cwd,
  debugPort,
  disconnect,
  dlopen,
  domain,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exitCode,
  finalization,
  getActiveResourcesInfo,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getMaxListeners,
  getuid,
  hasUncaughtExceptionCaptureCallback,
  hrtime: hrtime3,
  initgroups,
  kill,
  listenerCount,
  listeners,
  loadEnvFile,
  mainModule,
  memoryUsage,
  moduleLoadList,
  nextTick,
  off,
  on,
  once,
  openStdin,
  permission,
  pid,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  reallyExit,
  ref,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  send,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setMaxListeners,
  setSourceMapsEnabled,
  setuid,
  setUncaughtExceptionCaptureCallback,
  sourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  throwDeprecation,
  title,
  traceDeprecation,
  umask,
  unref,
  uptime,
  version,
  versions
} = unenvProcess;
var _process = {
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  hasUncaughtExceptionCaptureCallback,
  setUncaughtExceptionCaptureCallback,
  loadEnvFile,
  sourceMapsEnabled,
  arch,
  argv,
  argv0,
  chdir,
  config,
  connected,
  constrainedMemory,
  availableMemory,
  cpuUsage,
  cwd,
  debugPort,
  dlopen,
  disconnect,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exit,
  finalization,
  features,
  getBuiltinModule,
  getActiveResourcesInfo,
  getMaxListeners,
  hrtime: hrtime3,
  kill,
  listeners,
  listenerCount,
  memoryUsage,
  nextTick,
  on,
  off,
  once,
  pid,
  platform,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  setMaxListeners,
  setSourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  title,
  throwDeprecation,
  traceDeprecation,
  umask,
  uptime,
  version,
  versions,
  // @ts-expect-error old API
  domain,
  initgroups,
  moduleLoadList,
  reallyExit,
  openStdin,
  assert: assert2,
  binding,
  send,
  exitCode,
  channel,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getuid,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setuid,
  permission,
  mainModule,
  _events,
  _eventsCount,
  _exiting,
  _maxListeners,
  _debugEnd,
  _debugProcess,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _kill,
  _preload_modules,
  _rawDebug,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  _disconnect,
  _handleQueue,
  _pendingMessage,
  _channel,
  _send,
  _linkedBinding
};
var process_default = _process;

// ../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/_virtual_unenv_global_polyfill-@cloudflare-unenv-preset-node-process
globalThis.process = process_default;

// .wrangler/tmp/pages-ZbcN0q/functionsWorker-0.4761228346754971.mjs
import { Writable as Writable2 } from "node:stream";
import { EventEmitter as EventEmitter2 } from "node:events";
var __defProp2 = Object.defineProperty;
var __name2 = /* @__PURE__ */ __name((target, value) => __defProp2(target, "name", { value, configurable: true }), "__name");
// @__NO_SIDE_EFFECTS__
function createNotImplementedError2(name) {
  return new Error(`[unenv] ${name} is not implemented yet!`);
}
__name(createNotImplementedError2, "createNotImplementedError");
__name2(createNotImplementedError2, "createNotImplementedError");
// @__NO_SIDE_EFFECTS__
function notImplemented2(name) {
  const fn = /* @__PURE__ */ __name2(() => {
    throw /* @__PURE__ */ createNotImplementedError2(name);
  }, "fn");
  return Object.assign(fn, { __unenv__: true });
}
__name(notImplemented2, "notImplemented");
__name2(notImplemented2, "notImplemented");
// @__NO_SIDE_EFFECTS__
function notImplementedClass2(name) {
  return class {
    __unenv__ = true;
    constructor() {
      throw new Error(`[unenv] ${name} is not implemented yet!`);
    }
  };
}
__name(notImplementedClass2, "notImplementedClass");
__name2(notImplementedClass2, "notImplementedClass");
var _timeOrigin2 = globalThis.performance?.timeOrigin ?? Date.now();
var _performanceNow2 = globalThis.performance?.now ? globalThis.performance.now.bind(globalThis.performance) : () => Date.now() - _timeOrigin2;
var nodeTiming2 = {
  name: "node",
  entryType: "node",
  startTime: 0,
  duration: 0,
  nodeStart: 0,
  v8Start: 0,
  bootstrapComplete: 0,
  environment: 0,
  loopStart: 0,
  loopExit: 0,
  idleTime: 0,
  uvMetricsInfo: {
    loopCount: 0,
    events: 0,
    eventsWaiting: 0
  },
  detail: void 0,
  toJSON() {
    return this;
  }
};
var PerformanceEntry2 = class {
  static {
    __name(this, "PerformanceEntry");
  }
  static {
    __name2(this, "PerformanceEntry");
  }
  __unenv__ = true;
  detail;
  entryType = "event";
  name;
  startTime;
  constructor(name, options) {
    this.name = name;
    this.startTime = options?.startTime || _performanceNow2();
    this.detail = options?.detail;
  }
  get duration() {
    return _performanceNow2() - this.startTime;
  }
  toJSON() {
    return {
      name: this.name,
      entryType: this.entryType,
      startTime: this.startTime,
      duration: this.duration,
      detail: this.detail
    };
  }
};
var PerformanceMark3 = class PerformanceMark22 extends PerformanceEntry2 {
  static {
    __name(this, "PerformanceMark2");
  }
  static {
    __name2(this, "PerformanceMark");
  }
  entryType = "mark";
  constructor() {
    super(...arguments);
  }
  get duration() {
    return 0;
  }
};
var PerformanceMeasure2 = class extends PerformanceEntry2 {
  static {
    __name(this, "PerformanceMeasure");
  }
  static {
    __name2(this, "PerformanceMeasure");
  }
  entryType = "measure";
};
var PerformanceResourceTiming2 = class extends PerformanceEntry2 {
  static {
    __name(this, "PerformanceResourceTiming");
  }
  static {
    __name2(this, "PerformanceResourceTiming");
  }
  entryType = "resource";
  serverTiming = [];
  connectEnd = 0;
  connectStart = 0;
  decodedBodySize = 0;
  domainLookupEnd = 0;
  domainLookupStart = 0;
  encodedBodySize = 0;
  fetchStart = 0;
  initiatorType = "";
  name = "";
  nextHopProtocol = "";
  redirectEnd = 0;
  redirectStart = 0;
  requestStart = 0;
  responseEnd = 0;
  responseStart = 0;
  secureConnectionStart = 0;
  startTime = 0;
  transferSize = 0;
  workerStart = 0;
  responseStatus = 0;
};
var PerformanceObserverEntryList2 = class {
  static {
    __name(this, "PerformanceObserverEntryList");
  }
  static {
    __name2(this, "PerformanceObserverEntryList");
  }
  __unenv__ = true;
  getEntries() {
    return [];
  }
  getEntriesByName(_name, _type) {
    return [];
  }
  getEntriesByType(type) {
    return [];
  }
};
var Performance2 = class {
  static {
    __name(this, "Performance");
  }
  static {
    __name2(this, "Performance");
  }
  __unenv__ = true;
  timeOrigin = _timeOrigin2;
  eventCounts = /* @__PURE__ */ new Map();
  _entries = [];
  _resourceTimingBufferSize = 0;
  navigation = void 0;
  timing = void 0;
  timerify(_fn, _options) {
    throw /* @__PURE__ */ createNotImplementedError2("Performance.timerify");
  }
  get nodeTiming() {
    return nodeTiming2;
  }
  eventLoopUtilization() {
    return {};
  }
  markResourceTiming() {
    return new PerformanceResourceTiming2("");
  }
  onresourcetimingbufferfull = null;
  now() {
    if (this.timeOrigin === _timeOrigin2) {
      return _performanceNow2();
    }
    return Date.now() - this.timeOrigin;
  }
  clearMarks(markName) {
    this._entries = markName ? this._entries.filter((e) => e.name !== markName) : this._entries.filter((e) => e.entryType !== "mark");
  }
  clearMeasures(measureName) {
    this._entries = measureName ? this._entries.filter((e) => e.name !== measureName) : this._entries.filter((e) => e.entryType !== "measure");
  }
  clearResourceTimings() {
    this._entries = this._entries.filter((e) => e.entryType !== "resource" || e.entryType !== "navigation");
  }
  getEntries() {
    return this._entries;
  }
  getEntriesByName(name, type) {
    return this._entries.filter((e) => e.name === name && (!type || e.entryType === type));
  }
  getEntriesByType(type) {
    return this._entries.filter((e) => e.entryType === type);
  }
  mark(name, options) {
    const entry = new PerformanceMark3(name, options);
    this._entries.push(entry);
    return entry;
  }
  measure(measureName, startOrMeasureOptions, endMark) {
    let start;
    let end;
    if (typeof startOrMeasureOptions === "string") {
      start = this.getEntriesByName(startOrMeasureOptions, "mark")[0]?.startTime;
      end = this.getEntriesByName(endMark, "mark")[0]?.startTime;
    } else {
      start = Number.parseFloat(startOrMeasureOptions?.start) || this.now();
      end = Number.parseFloat(startOrMeasureOptions?.end) || this.now();
    }
    const entry = new PerformanceMeasure2(measureName, {
      startTime: start,
      detail: {
        start,
        end
      }
    });
    this._entries.push(entry);
    return entry;
  }
  setResourceTimingBufferSize(maxSize) {
    this._resourceTimingBufferSize = maxSize;
  }
  addEventListener(type, listener, options) {
    throw /* @__PURE__ */ createNotImplementedError2("Performance.addEventListener");
  }
  removeEventListener(type, listener, options) {
    throw /* @__PURE__ */ createNotImplementedError2("Performance.removeEventListener");
  }
  dispatchEvent(event) {
    throw /* @__PURE__ */ createNotImplementedError2("Performance.dispatchEvent");
  }
  toJSON() {
    return this;
  }
};
var PerformanceObserver2 = class {
  static {
    __name(this, "PerformanceObserver");
  }
  static {
    __name2(this, "PerformanceObserver");
  }
  __unenv__ = true;
  static supportedEntryTypes = [];
  _callback = null;
  constructor(callback) {
    this._callback = callback;
  }
  takeRecords() {
    return [];
  }
  disconnect() {
    throw /* @__PURE__ */ createNotImplementedError2("PerformanceObserver.disconnect");
  }
  observe(options) {
    throw /* @__PURE__ */ createNotImplementedError2("PerformanceObserver.observe");
  }
  bind(fn) {
    return fn;
  }
  runInAsyncScope(fn, thisArg, ...args) {
    return fn.call(thisArg, ...args);
  }
  asyncId() {
    return 0;
  }
  triggerAsyncId() {
    return 0;
  }
  emitDestroy() {
    return this;
  }
};
var performance2 = globalThis.performance && "addEventListener" in globalThis.performance ? globalThis.performance : new Performance2();
if (!("__unenv__" in performance2)) {
  const proto = Performance2.prototype;
  for (const key of Object.getOwnPropertyNames(proto)) {
    if (key !== "constructor" && !(key in performance2)) {
      const desc = Object.getOwnPropertyDescriptor(proto, key);
      if (desc) {
        Object.defineProperty(performance2, key, desc);
      }
    }
  }
}
globalThis.performance = performance2;
globalThis.Performance = Performance2;
globalThis.PerformanceEntry = PerformanceEntry2;
globalThis.PerformanceMark = PerformanceMark3;
globalThis.PerformanceMeasure = PerformanceMeasure2;
globalThis.PerformanceObserver = PerformanceObserver2;
globalThis.PerformanceObserverEntryList = PerformanceObserverEntryList2;
globalThis.PerformanceResourceTiming = PerformanceResourceTiming2;
var noop_default2 = Object.assign(() => {
}, { __unenv__: true });
var _console2 = globalThis.console;
var _ignoreErrors2 = true;
var _stderr2 = new Writable2();
var _stdout2 = new Writable2();
var log3 = _console2?.log ?? noop_default2;
var info3 = _console2?.info ?? log3;
var trace3 = _console2?.trace ?? info3;
var debug3 = _console2?.debug ?? log3;
var table3 = _console2?.table ?? log3;
var error3 = _console2?.error ?? log3;
var warn3 = _console2?.warn ?? error3;
var createTask3 = _console2?.createTask ?? /* @__PURE__ */ notImplemented2("console.createTask");
var clear3 = _console2?.clear ?? noop_default2;
var count3 = _console2?.count ?? noop_default2;
var countReset3 = _console2?.countReset ?? noop_default2;
var dir3 = _console2?.dir ?? noop_default2;
var dirxml3 = _console2?.dirxml ?? noop_default2;
var group3 = _console2?.group ?? noop_default2;
var groupEnd3 = _console2?.groupEnd ?? noop_default2;
var groupCollapsed3 = _console2?.groupCollapsed ?? noop_default2;
var profile3 = _console2?.profile ?? noop_default2;
var profileEnd3 = _console2?.profileEnd ?? noop_default2;
var time3 = _console2?.time ?? noop_default2;
var timeEnd3 = _console2?.timeEnd ?? noop_default2;
var timeLog3 = _console2?.timeLog ?? noop_default2;
var timeStamp3 = _console2?.timeStamp ?? noop_default2;
var Console2 = _console2?.Console ?? /* @__PURE__ */ notImplementedClass2("console.Console");
var _times2 = /* @__PURE__ */ new Map();
var _stdoutErrorHandler2 = noop_default2;
var _stderrErrorHandler2 = noop_default2;
var workerdConsole2 = globalThis["console"];
var {
  assert: assert3,
  clear: clear22,
  // @ts-expect-error undocumented public API
  context: context2,
  count: count22,
  countReset: countReset22,
  // @ts-expect-error undocumented public API
  createTask: createTask22,
  debug: debug22,
  dir: dir22,
  dirxml: dirxml22,
  error: error22,
  group: group22,
  groupCollapsed: groupCollapsed22,
  groupEnd: groupEnd22,
  info: info22,
  log: log22,
  profile: profile22,
  profileEnd: profileEnd22,
  table: table22,
  time: time22,
  timeEnd: timeEnd22,
  timeLog: timeLog22,
  timeStamp: timeStamp22,
  trace: trace22,
  warn: warn22
} = workerdConsole2;
Object.assign(workerdConsole2, {
  Console: Console2,
  _ignoreErrors: _ignoreErrors2,
  _stderr: _stderr2,
  _stderrErrorHandler: _stderrErrorHandler2,
  _stdout: _stdout2,
  _stdoutErrorHandler: _stdoutErrorHandler2,
  _times: _times2
});
var console_default2 = workerdConsole2;
globalThis.console = console_default2;
var hrtime4 = /* @__PURE__ */ Object.assign(/* @__PURE__ */ __name2(/* @__PURE__ */ __name(function hrtime22(startTime) {
  const now = Date.now();
  const seconds = Math.trunc(now / 1e3);
  const nanos = now % 1e3 * 1e6;
  if (startTime) {
    let diffSeconds = seconds - startTime[0];
    let diffNanos = nanos - startTime[0];
    if (diffNanos < 0) {
      diffSeconds = diffSeconds - 1;
      diffNanos = 1e9 + diffNanos;
    }
    return [diffSeconds, diffNanos];
  }
  return [seconds, nanos];
}, "hrtime2"), "hrtime"), { bigint: /* @__PURE__ */ __name2(/* @__PURE__ */ __name(function bigint2() {
  return BigInt(Date.now() * 1e6);
}, "bigint"), "bigint") });
var ReadStream2 = class {
  static {
    __name(this, "ReadStream");
  }
  static {
    __name2(this, "ReadStream");
  }
  fd;
  isRaw = false;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  setRawMode(mode) {
    this.isRaw = mode;
    return this;
  }
};
var WriteStream2 = class {
  static {
    __name(this, "WriteStream");
  }
  static {
    __name2(this, "WriteStream");
  }
  fd;
  columns = 80;
  rows = 24;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  clearLine(dir32, callback) {
    callback && callback();
    return false;
  }
  clearScreenDown(callback) {
    callback && callback();
    return false;
  }
  cursorTo(x, y, callback) {
    callback && typeof callback === "function" && callback();
    return false;
  }
  moveCursor(dx, dy, callback) {
    callback && callback();
    return false;
  }
  getColorDepth(env22) {
    return 1;
  }
  hasColors(count32, env22) {
    return false;
  }
  getWindowSize() {
    return [this.columns, this.rows];
  }
  write(str, encoding, cb) {
    if (str instanceof Uint8Array) {
      str = new TextDecoder().decode(str);
    }
    try {
      console.log(str);
    } catch {
    }
    cb && typeof cb === "function" && cb();
    return false;
  }
};
var NODE_VERSION2 = "22.14.0";
var Process2 = class _Process extends EventEmitter2 {
  static {
    __name(this, "_Process");
  }
  static {
    __name2(this, "Process");
  }
  env;
  hrtime;
  nextTick;
  constructor(impl) {
    super();
    this.env = impl.env;
    this.hrtime = impl.hrtime;
    this.nextTick = impl.nextTick;
    for (const prop of [...Object.getOwnPropertyNames(_Process.prototype), ...Object.getOwnPropertyNames(EventEmitter2.prototype)]) {
      const value = this[prop];
      if (typeof value === "function") {
        this[prop] = value.bind(this);
      }
    }
  }
  // --- event emitter ---
  emitWarning(warning, type, code) {
    console.warn(`${code ? `[${code}] ` : ""}${type ? `${type}: ` : ""}${warning}`);
  }
  emit(...args) {
    return super.emit(...args);
  }
  listeners(eventName) {
    return super.listeners(eventName);
  }
  // --- stdio (lazy initializers) ---
  #stdin;
  #stdout;
  #stderr;
  get stdin() {
    return this.#stdin ??= new ReadStream2(0);
  }
  get stdout() {
    return this.#stdout ??= new WriteStream2(1);
  }
  get stderr() {
    return this.#stderr ??= new WriteStream2(2);
  }
  // --- cwd ---
  #cwd = "/";
  chdir(cwd22) {
    this.#cwd = cwd22;
  }
  cwd() {
    return this.#cwd;
  }
  // --- dummy props and getters ---
  arch = "";
  platform = "";
  argv = [];
  argv0 = "";
  execArgv = [];
  execPath = "";
  title = "";
  pid = 200;
  ppid = 100;
  get version() {
    return `v${NODE_VERSION2}`;
  }
  get versions() {
    return { node: NODE_VERSION2 };
  }
  get allowedNodeEnvironmentFlags() {
    return /* @__PURE__ */ new Set();
  }
  get sourceMapsEnabled() {
    return false;
  }
  get debugPort() {
    return 0;
  }
  get throwDeprecation() {
    return false;
  }
  get traceDeprecation() {
    return false;
  }
  get features() {
    return {};
  }
  get release() {
    return {};
  }
  get connected() {
    return false;
  }
  get config() {
    return {};
  }
  get moduleLoadList() {
    return [];
  }
  constrainedMemory() {
    return 0;
  }
  availableMemory() {
    return 0;
  }
  uptime() {
    return 0;
  }
  resourceUsage() {
    return {};
  }
  // --- noop methods ---
  ref() {
  }
  unref() {
  }
  // --- unimplemented methods ---
  umask() {
    throw /* @__PURE__ */ createNotImplementedError2("process.umask");
  }
  getBuiltinModule() {
    return void 0;
  }
  getActiveResourcesInfo() {
    throw /* @__PURE__ */ createNotImplementedError2("process.getActiveResourcesInfo");
  }
  exit() {
    throw /* @__PURE__ */ createNotImplementedError2("process.exit");
  }
  reallyExit() {
    throw /* @__PURE__ */ createNotImplementedError2("process.reallyExit");
  }
  kill() {
    throw /* @__PURE__ */ createNotImplementedError2("process.kill");
  }
  abort() {
    throw /* @__PURE__ */ createNotImplementedError2("process.abort");
  }
  dlopen() {
    throw /* @__PURE__ */ createNotImplementedError2("process.dlopen");
  }
  setSourceMapsEnabled() {
    throw /* @__PURE__ */ createNotImplementedError2("process.setSourceMapsEnabled");
  }
  loadEnvFile() {
    throw /* @__PURE__ */ createNotImplementedError2("process.loadEnvFile");
  }
  disconnect() {
    throw /* @__PURE__ */ createNotImplementedError2("process.disconnect");
  }
  cpuUsage() {
    throw /* @__PURE__ */ createNotImplementedError2("process.cpuUsage");
  }
  setUncaughtExceptionCaptureCallback() {
    throw /* @__PURE__ */ createNotImplementedError2("process.setUncaughtExceptionCaptureCallback");
  }
  hasUncaughtExceptionCaptureCallback() {
    throw /* @__PURE__ */ createNotImplementedError2("process.hasUncaughtExceptionCaptureCallback");
  }
  initgroups() {
    throw /* @__PURE__ */ createNotImplementedError2("process.initgroups");
  }
  openStdin() {
    throw /* @__PURE__ */ createNotImplementedError2("process.openStdin");
  }
  assert() {
    throw /* @__PURE__ */ createNotImplementedError2("process.assert");
  }
  binding() {
    throw /* @__PURE__ */ createNotImplementedError2("process.binding");
  }
  // --- attached interfaces ---
  permission = { has: /* @__PURE__ */ notImplemented2("process.permission.has") };
  report = {
    directory: "",
    filename: "",
    signal: "SIGUSR2",
    compact: false,
    reportOnFatalError: false,
    reportOnSignal: false,
    reportOnUncaughtException: false,
    getReport: /* @__PURE__ */ notImplemented2("process.report.getReport"),
    writeReport: /* @__PURE__ */ notImplemented2("process.report.writeReport")
  };
  finalization = {
    register: /* @__PURE__ */ notImplemented2("process.finalization.register"),
    unregister: /* @__PURE__ */ notImplemented2("process.finalization.unregister"),
    registerBeforeExit: /* @__PURE__ */ notImplemented2("process.finalization.registerBeforeExit")
  };
  memoryUsage = Object.assign(() => ({
    arrayBuffers: 0,
    rss: 0,
    external: 0,
    heapTotal: 0,
    heapUsed: 0
  }), { rss: /* @__PURE__ */ __name2(() => 0, "rss") });
  // --- undefined props ---
  mainModule = void 0;
  domain = void 0;
  // optional
  send = void 0;
  exitCode = void 0;
  channel = void 0;
  getegid = void 0;
  geteuid = void 0;
  getgid = void 0;
  getgroups = void 0;
  getuid = void 0;
  setegid = void 0;
  seteuid = void 0;
  setgid = void 0;
  setgroups = void 0;
  setuid = void 0;
  // internals
  _events = void 0;
  _eventsCount = void 0;
  _exiting = void 0;
  _maxListeners = void 0;
  _debugEnd = void 0;
  _debugProcess = void 0;
  _fatalException = void 0;
  _getActiveHandles = void 0;
  _getActiveRequests = void 0;
  _kill = void 0;
  _preload_modules = void 0;
  _rawDebug = void 0;
  _startProfilerIdleNotifier = void 0;
  _stopProfilerIdleNotifier = void 0;
  _tickCallback = void 0;
  _disconnect = void 0;
  _handleQueue = void 0;
  _pendingMessage = void 0;
  _channel = void 0;
  _send = void 0;
  _linkedBinding = void 0;
};
var globalProcess2 = globalThis["process"];
var getBuiltinModule2 = globalProcess2.getBuiltinModule;
var workerdProcess2 = getBuiltinModule2("node:process");
var unenvProcess2 = new Process2({
  env: globalProcess2.env,
  hrtime: hrtime4,
  // `nextTick` is available from workerd process v1
  nextTick: workerdProcess2.nextTick
});
var { exit: exit2, features: features2, platform: platform2 } = workerdProcess2;
var {
  _channel: _channel2,
  _debugEnd: _debugEnd2,
  _debugProcess: _debugProcess2,
  _disconnect: _disconnect2,
  _events: _events2,
  _eventsCount: _eventsCount2,
  _exiting: _exiting2,
  _fatalException: _fatalException2,
  _getActiveHandles: _getActiveHandles2,
  _getActiveRequests: _getActiveRequests2,
  _handleQueue: _handleQueue2,
  _kill: _kill2,
  _linkedBinding: _linkedBinding2,
  _maxListeners: _maxListeners2,
  _pendingMessage: _pendingMessage2,
  _preload_modules: _preload_modules2,
  _rawDebug: _rawDebug2,
  _send: _send2,
  _startProfilerIdleNotifier: _startProfilerIdleNotifier2,
  _stopProfilerIdleNotifier: _stopProfilerIdleNotifier2,
  _tickCallback: _tickCallback2,
  abort: abort2,
  addListener: addListener2,
  allowedNodeEnvironmentFlags: allowedNodeEnvironmentFlags2,
  arch: arch2,
  argv: argv2,
  argv0: argv02,
  assert: assert22,
  availableMemory: availableMemory2,
  binding: binding2,
  channel: channel2,
  chdir: chdir2,
  config: config2,
  connected: connected2,
  constrainedMemory: constrainedMemory2,
  cpuUsage: cpuUsage2,
  cwd: cwd2,
  debugPort: debugPort2,
  disconnect: disconnect2,
  dlopen: dlopen2,
  domain: domain2,
  emit: emit2,
  emitWarning: emitWarning2,
  env: env2,
  eventNames: eventNames2,
  execArgv: execArgv2,
  execPath: execPath2,
  exitCode: exitCode2,
  finalization: finalization2,
  getActiveResourcesInfo: getActiveResourcesInfo2,
  getegid: getegid2,
  geteuid: geteuid2,
  getgid: getgid2,
  getgroups: getgroups2,
  getMaxListeners: getMaxListeners2,
  getuid: getuid2,
  hasUncaughtExceptionCaptureCallback: hasUncaughtExceptionCaptureCallback2,
  hrtime: hrtime32,
  initgroups: initgroups2,
  kill: kill2,
  listenerCount: listenerCount2,
  listeners: listeners2,
  loadEnvFile: loadEnvFile2,
  mainModule: mainModule2,
  memoryUsage: memoryUsage2,
  moduleLoadList: moduleLoadList2,
  nextTick: nextTick2,
  off: off2,
  on: on2,
  once: once2,
  openStdin: openStdin2,
  permission: permission2,
  pid: pid2,
  ppid: ppid2,
  prependListener: prependListener2,
  prependOnceListener: prependOnceListener2,
  rawListeners: rawListeners2,
  reallyExit: reallyExit2,
  ref: ref2,
  release: release2,
  removeAllListeners: removeAllListeners2,
  removeListener: removeListener2,
  report: report2,
  resourceUsage: resourceUsage2,
  send: send2,
  setegid: setegid2,
  seteuid: seteuid2,
  setgid: setgid2,
  setgroups: setgroups2,
  setMaxListeners: setMaxListeners2,
  setSourceMapsEnabled: setSourceMapsEnabled2,
  setuid: setuid2,
  setUncaughtExceptionCaptureCallback: setUncaughtExceptionCaptureCallback2,
  sourceMapsEnabled: sourceMapsEnabled2,
  stderr: stderr2,
  stdin: stdin2,
  stdout: stdout2,
  throwDeprecation: throwDeprecation2,
  title: title2,
  traceDeprecation: traceDeprecation2,
  umask: umask2,
  unref: unref2,
  uptime: uptime2,
  version: version2,
  versions: versions2
} = unenvProcess2;
var _process2 = {
  abort: abort2,
  addListener: addListener2,
  allowedNodeEnvironmentFlags: allowedNodeEnvironmentFlags2,
  hasUncaughtExceptionCaptureCallback: hasUncaughtExceptionCaptureCallback2,
  setUncaughtExceptionCaptureCallback: setUncaughtExceptionCaptureCallback2,
  loadEnvFile: loadEnvFile2,
  sourceMapsEnabled: sourceMapsEnabled2,
  arch: arch2,
  argv: argv2,
  argv0: argv02,
  chdir: chdir2,
  config: config2,
  connected: connected2,
  constrainedMemory: constrainedMemory2,
  availableMemory: availableMemory2,
  cpuUsage: cpuUsage2,
  cwd: cwd2,
  debugPort: debugPort2,
  dlopen: dlopen2,
  disconnect: disconnect2,
  emit: emit2,
  emitWarning: emitWarning2,
  env: env2,
  eventNames: eventNames2,
  execArgv: execArgv2,
  execPath: execPath2,
  exit: exit2,
  finalization: finalization2,
  features: features2,
  getBuiltinModule: getBuiltinModule2,
  getActiveResourcesInfo: getActiveResourcesInfo2,
  getMaxListeners: getMaxListeners2,
  hrtime: hrtime32,
  kill: kill2,
  listeners: listeners2,
  listenerCount: listenerCount2,
  memoryUsage: memoryUsage2,
  nextTick: nextTick2,
  on: on2,
  off: off2,
  once: once2,
  pid: pid2,
  platform: platform2,
  ppid: ppid2,
  prependListener: prependListener2,
  prependOnceListener: prependOnceListener2,
  rawListeners: rawListeners2,
  release: release2,
  removeAllListeners: removeAllListeners2,
  removeListener: removeListener2,
  report: report2,
  resourceUsage: resourceUsage2,
  setMaxListeners: setMaxListeners2,
  setSourceMapsEnabled: setSourceMapsEnabled2,
  stderr: stderr2,
  stdin: stdin2,
  stdout: stdout2,
  title: title2,
  throwDeprecation: throwDeprecation2,
  traceDeprecation: traceDeprecation2,
  umask: umask2,
  uptime: uptime2,
  version: version2,
  versions: versions2,
  // @ts-expect-error old API
  domain: domain2,
  initgroups: initgroups2,
  moduleLoadList: moduleLoadList2,
  reallyExit: reallyExit2,
  openStdin: openStdin2,
  assert: assert22,
  binding: binding2,
  send: send2,
  exitCode: exitCode2,
  channel: channel2,
  getegid: getegid2,
  geteuid: geteuid2,
  getgid: getgid2,
  getgroups: getgroups2,
  getuid: getuid2,
  setegid: setegid2,
  seteuid: seteuid2,
  setgid: setgid2,
  setgroups: setgroups2,
  setuid: setuid2,
  permission: permission2,
  mainModule: mainModule2,
  _events: _events2,
  _eventsCount: _eventsCount2,
  _exiting: _exiting2,
  _maxListeners: _maxListeners2,
  _debugEnd: _debugEnd2,
  _debugProcess: _debugProcess2,
  _fatalException: _fatalException2,
  _getActiveHandles: _getActiveHandles2,
  _getActiveRequests: _getActiveRequests2,
  _kill: _kill2,
  _preload_modules: _preload_modules2,
  _rawDebug: _rawDebug2,
  _startProfilerIdleNotifier: _startProfilerIdleNotifier2,
  _stopProfilerIdleNotifier: _stopProfilerIdleNotifier2,
  _tickCallback: _tickCallback2,
  _disconnect: _disconnect2,
  _handleQueue: _handleQueue2,
  _pendingMessage: _pendingMessage2,
  _channel: _channel2,
  _send: _send2,
  _linkedBinding: _linkedBinding2
};
var process_default2 = _process2;
globalThis.process = process_default2;
function generateId() {
  return crypto.randomUUID();
}
__name(generateId, "generateId");
__name2(generateId, "generateId");
function generateSessionId() {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
__name(generateSessionId, "generateSessionId");
__name2(generateSessionId, "generateSessionId");
var PBKDF2_ITERATIONS = 12e4;
function hexToBytes(hex) {
  const clean = hex.replace(/-/g, "");
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}
__name(hexToBytes, "hexToBytes");
__name2(hexToBytes, "hexToBytes");
function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
__name(bytesToHex, "bytesToHex");
__name2(bytesToHex, "bytesToHex");
function timingSafeEqualHex(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}
__name(timingSafeEqualHex, "timingSafeEqualHex");
__name2(timingSafeEqualHex, "timingSafeEqualHex");
async function derivePbkdf2(password, salt, iterations) {
  const baseKey = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );
  const key = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      hash: { name: "SHA-256" },
      salt,
      iterations,
      length: 256
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt"]
  );
  const raw = await crypto.subtle.exportKey("raw", key);
  return new Uint8Array(raw);
}
__name(derivePbkdf2, "derivePbkdf2");
__name2(derivePbkdf2, "derivePbkdf2");
async function sha256Hex(password) {
  const hashBuffer = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(password)
  );
  return bytesToHex(new Uint8Array(hashBuffer));
}
__name(sha256Hex, "sha256Hex");
__name2(sha256Hex, "sha256Hex");
function isLegacyHash(stored) {
  return /^[0-9a-f]{64}$/.test(stored);
}
__name(isLegacyHash, "isLegacyHash");
__name2(isLegacyHash, "isLegacyHash");
async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const derived = await derivePbkdf2(
    password,
    salt,
    PBKDF2_ITERATIONS
  );
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${bytesToHex(salt)}$${bytesToHex(derived)}`;
}
__name(hashPassword, "hashPassword");
__name2(hashPassword, "hashPassword");
async function verifyPassword(password, stored) {
  if (isLegacyHash(stored)) {
    return timingSafeEqualHex(await sha256Hex(password), stored);
  }
  const parts = stored.split("$");
  if (parts.length === 4 && parts[0] === "pbkdf2_sha256") {
    const iterations = Number.parseInt(parts[1], 10);
    const salt = hexToBytes(parts[2]);
    const expected = parts[3];
    if (!Number.isFinite(iterations) || iterations <= 0) return false;
    const derived = await derivePbkdf2(password, salt, iterations);
    return timingSafeEqualHex(bytesToHex(derived), expected);
  }
  return false;
}
__name(verifyPassword, "verifyPassword");
__name2(verifyPassword, "verifyPassword");
var LOGIN_MAX_ATTEMPTS = 5;
var LOGIN_LOCKOUT_SECONDS = 15 * 60;
async function ensureLoginThrottleTable(db) {
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS login_throttle (
        key TEXT PRIMARY KEY,
        attempts INTEGER NOT NULL DEFAULT 0,
        window_start INTEGER NOT NULL,
        blocked_until INTEGER NOT NULL DEFAULT 0
      )`
  ).run();
}
__name(ensureLoginThrottleTable, "ensureLoginThrottleTable");
__name2(ensureLoginThrottleTable, "ensureLoginThrottleTable");
async function isLoginBlocked(db, key) {
  await ensureLoginThrottleTable(db);
  const row = await db.prepare("SELECT * FROM login_throttle WHERE key = ?").bind(key).first();
  if (!row) return false;
  const now = Math.floor(Date.now() / 1e3);
  if (row.blocked_until > now) return true;
  if (now - row.window_start > LOGIN_LOCKOUT_SECONDS) return false;
  return row.attempts >= LOGIN_MAX_ATTEMPTS;
}
__name(isLoginBlocked, "isLoginBlocked");
__name2(isLoginBlocked, "isLoginBlocked");
async function registerLoginFailure(db, key) {
  await ensureLoginThrottleTable(db);
  const now = Math.floor(Date.now() / 1e3);
  const row = await db.prepare("SELECT * FROM login_throttle WHERE key = ?").bind(key).first();
  if (!row) {
    await db.prepare(
      "INSERT INTO login_throttle (key, attempts, window_start, blocked_until) VALUES (?, 1, ?, 0)"
    ).bind(key, now).run();
    return;
  }
  const expired = now - row.window_start > LOGIN_LOCKOUT_SECONDS;
  const attempts = expired || row.attempts === 0 ? 1 : row.attempts + 1;
  const windowStart = expired || row.attempts === 0 ? now : row.window_start;
  const blockedUntil = attempts >= LOGIN_MAX_ATTEMPTS ? now + LOGIN_LOCKOUT_SECONDS : 0;
  await db.prepare(
    "UPDATE login_throttle SET attempts = ?, window_start = ?, blocked_until = ? WHERE key = ?"
  ).bind(attempts, windowStart, blockedUntil, key).run();
}
__name(registerLoginFailure, "registerLoginFailure");
__name2(registerLoginFailure, "registerLoginFailure");
async function clearLoginAttempts(db, key) {
  await db.prepare("DELETE FROM login_throttle WHERE key = ?").bind(key).run();
}
__name(clearLoginAttempts, "clearLoginAttempts");
__name2(clearLoginAttempts, "clearLoginAttempts");
async function createJWT(payload, secret) {
  const header = { alg: "HS256", typ: "JWT" };
  const now = Math.floor(Date.now() / 1e3);
  const fullPayload = { ...payload, iat: now, exp: now + 60 * 60 * 24 * 7 };
  const encodedHeader = btoa(JSON.stringify(header)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  const encodedPayload = btoa(JSON.stringify(fullPayload)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  const signature = await crypto.subtle.sign(
    "HMAC",
    await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    ),
    new TextEncoder().encode(`${encodedHeader}.${encodedPayload}`)
  );
  const encodedSignature = btoa(String.fromCharCode(...new Uint8Array(signature))).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  return `${encodedHeader}.${encodedPayload}.${encodedSignature}`;
}
__name(createJWT, "createJWT");
__name2(createJWT, "createJWT");
async function verifyJWT(token, secret) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [header, payload, signature] = parts;
    const expectedSignature = await crypto.subtle.sign(
      "HMAC",
      await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(secret),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"]
      ),
      new TextEncoder().encode(`${header}.${payload}`)
    );
    const expectedSignatureB64 = btoa(String.fromCharCode(...new Uint8Array(expectedSignature))).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
    if (signature !== expectedSignatureB64) return null;
    const decodedPayload = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    if (decodedPayload.exp && decodedPayload.exp < Math.floor(Date.now() / 1e3)) {
      return null;
    }
    return decodedPayload;
  } catch {
    return null;
  }
}
__name(verifyJWT, "verifyJWT");
__name2(verifyJWT, "verifyJWT");
function getClientIP(request) {
  return request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() || "unknown";
}
__name(getClientIP, "getClientIP");
__name2(getClientIP, "getClientIP");
function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}
__name(jsonResponse, "jsonResponse");
__name2(jsonResponse, "jsonResponse");
function errorResponse(message, status = 400) {
  return jsonResponse({ error: message }, status);
}
__name(errorResponse, "errorResponse");
__name2(errorResponse, "errorResponse");
async function requireAuth(request, env22) {
  const cookieHeader = request.headers.get("Cookie");
  if (!cookieHeader) {
    return errorResponse("Unauthorized", 401);
  }
  const cookies = Object.fromEntries(
    cookieHeader.split(";").map((c) => {
      const [key, ...val] = c.split("=");
      return [key.trim(), val.join("=").trim()];
    })
  );
  const sessionToken = cookies["admin_session"];
  if (!sessionToken) {
    return errorResponse("Unauthorized", 401);
  }
  const payload = await verifyJWT(sessionToken, env22.JWT_SECRET);
  if (!payload || !payload.userId) {
    return errorResponse("Invalid session", 401);
  }
  const session = await env22.DB.prepare(
    "SELECT * FROM admin_sessions WHERE id = ? AND expires_at > ?"
  ).bind(payload.sessionId, Math.floor(Date.now() / 1e3)).first();
  if (!session) {
    return errorResponse("Session expired", 401);
  }
  const user = await env22.DB.prepare(
    "SELECT id, email, name, role FROM admin_users WHERE id = ?"
  ).bind(session.user_id).first();
  if (!user) {
    return errorResponse("User not found", 401);
  }
  return user;
}
__name(requireAuth, "requireAuth");
__name2(requireAuth, "requireAuth");
async function logAudit(db, entityType, entityId, action, oldValues, newValues, userId, request) {
  await db.prepare(`
    INSERT INTO audit_logs (id, entity_type, entity_id, action, old_values, new_values, user_id, ip_address, 
user_agent)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    generateId(),
    entityType,
    entityId,
    action,
    oldValues ? JSON.stringify(oldValues) : null,
    newValues ? JSON.stringify(newValues) : null,
    userId,
    getClientIP(request),
    request.headers.get("User-Agent")
  ).run();
}
__name(logAudit, "logAudit");
__name2(logAudit, "logAudit");
async function requireTournament(env22, tournamentId) {
  const tournament = await env22.DB.prepare(
    "SELECT * FROM tournaments WHERE id = ?"
  ).bind(tournamentId).first();
  if (!tournament) {
    return { ok: false, response: errorResponse("Tournament not found", 404) };
  }
  return { ok: true, tournament };
}
__name(requireTournament, "requireTournament");
__name2(requireTournament, "requireTournament");
async function requireStage2(env22, tournamentId, stageId) {
  const stage = await env22.DB.prepare(
    "SELECT * FROM tournament_stages WHERE id = ? AND tournament_id = ?"
  ).bind(stageId, tournamentId).first();
  if (!stage) {
    return { ok: false, response: errorResponse("Stage not found in this tournament", 404) };
  }
  return { ok: true, stage };
}
__name(requireStage2, "requireStage2");
__name2(requireStage2, "requireStage");
var onRequestGet = /* @__PURE__ */ __name2(async (context22) => {
  const { env: env22, params } = context22;
  const tournamentId = params.id;
  const runId = params.runId;
  const t = await requireTournament(env22, tournamentId);
  if (!t.ok) return t.response;
  try {
    const run = await env22.DB.prepare(`
      SELECT pr.*, au.name as user_name
      FROM tournament_progression_runs pr
      LEFT JOIN admin_users au ON pr.created_by = au.id
      WHERE pr.id = ? AND pr.tournament_id = ?
    `).bind(runId, tournamentId).first();
    if (!run) return errorResponse("Progression run not found", 404);
    return jsonResponse({ progression_run: run });
  } catch (e) {
    console.error("Get progression run error:", e);
    return errorResponse("Failed to fetch progression run", 500);
  }
}, "onRequestGet");
var onRequestPut = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22, params } = context22;
  const matchId = params.matchId;
  const authResult = await requireAuth(request, env22);
  if (authResult instanceof Response) return authResult;
  const user = authResult;
  try {
    const match2 = await env22.DB.prepare("SELECT * FROM matches WHERE id = ?").bind(matchId).first();
    if (!match2) return errorResponse("Match not found", 404);
    const body = await request.json();
    const { status } = body;
    if (status) {
      await env22.DB.prepare("UPDATE matches SET status = ?, updated_at = ?, updated_by = ? WHERE id = ?").bind(status, Math.floor(Date.now() / 1e3), user.id, matchId).run();
      await logAudit(env22.DB, "match", matchId, "update", match2, { status }, user.id, void 0);
      return jsonResponse({ success: true, id: matchId, status });
    }
    return errorResponse("No fields to update", 400);
  } catch (e) {
    console.error("Update match result error:", e);
    return errorResponse("Failed to update match", 500);
  }
}, "onRequestPut");
var onRequestDelete = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22, params } = context22;
  const matchId = params.matchId;
  const authResult = await requireAuth(request, env22);
  if (authResult instanceof Response) return authResult;
  const user = authResult;
  try {
    const match2 = await env22.DB.prepare("SELECT * FROM matches WHERE id = ?").bind(matchId).first();
    if (!match2) return errorResponse("Match not found", 404);
    await env22.DB.prepare("DELETE FROM match_results WHERE match_id = ?").bind(matchId).run();
    await env22.DB.prepare("DELETE FROM matches WHERE id = ?").bind(matchId).run();
    await logAudit(env22.DB, "match", matchId, "delete", match2, null, user.id, void 0);
    return jsonResponse({ success: true });
  } catch (e) {
    console.error("Delete match error:", e);
    return errorResponse("Failed to delete match", 500);
  }
}, "onRequestDelete");
var onRequestPost = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22, params } = context22;
  const tournamentId = params.id;
  const authResult = await requireAuth(request, env22);
  if (authResult instanceof Response) return authResult;
  const user = authResult;
  const t = await requireTournament(env22, tournamentId);
  if (!t.ok) return t.response;
  try {
    const body = await request.json();
    const { from_stage_id, to_stage_id, advance_count, condition_type, group_id, preview = false } = body;
    const s = await requireStage2(env22, tournamentId, from_stage_id);
    if (!s.ok) return s.response;
    const d = await requireStage2(env22, tournamentId, to_stage_id);
    if (!d.ok) return d.response;
    const now = Math.floor(Date.now() / 1e3);
    if (preview) {
      return jsonResponse({
        preview: true,
        from_stage: from_stage_id,
        to_stage: to_stage_id,
        advance_count,
        condition_type,
        group_id,
        message: "Preview mode: no records written"
      });
    }
    const runId = generateId();
    await env22.DB.prepare(`
      INSERT INTO tournament_progression_runs (id, tournament_id, stage_id, rule_id, advanced_at, advanced_count, preview, created_by)
      VALUES (?, ?, ?, ?, ?, ?, 0, ?)
    `).bind(runId, tournamentId, to_stage_id, null, now, advance_count, user.id).run();
    await logAudit(env22.DB, "tournament_progression", runId, "advance", null, { from_stage_id, to_stage_id, advance_count, condition_type, group_id }, user.id, void 0);
    return jsonResponse({ success: true, run_id: runId, advanced_count: advance_count });
  } catch (e) {
    console.error("Advance error:", e);
    return errorResponse("Failed to advance teams", 500);
  }
}, "onRequestPost");
var onRequestGet2 = /* @__PURE__ */ __name2(async (context22) => {
  const { env: env22, params } = context22;
  const tournamentId = params.id;
  const t = await requireTournament(env22, tournamentId);
  if (!t.ok) return t.response;
  try {
    const allocations = await env22.DB.prepare(
      "SELECT * FROM tournament_group_allocations WHERE tournament_id = ? ORDER BY created_at DESC"
    ).bind(tournamentId).all();
    return jsonResponse({ allocations: allocations.results.map((a) => ({ ...a, allocations: a.allocations ? JSON.parse(a.allocations) : [] })) });
  } catch (e) {
    console.error("Get allocations error:", e);
    return errorResponse("Failed to fetch allocations", 500);
  }
}, "onRequestGet");
var onRequestPost2 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22, params } = context22;
  const tournamentId = params.id;
  const authResult = await requireAuth(request, env22);
  if (authResult instanceof Response) return authResult;
  const user = authResult;
  const t = await requireTournament(env22, tournamentId);
  if (!t.ok) return t.response;
  try {
    const body = await request.json();
    const { stage_id, method, seed, allocations } = body;
    if (!stage_id || !method || !Array.isArray(allocations)) {
      return errorResponse("stage_id, method and allocations are required", 400);
    }
    const id = generateId();
    const now = Math.floor(Date.now() / 1e3);
    await env22.DB.prepare(`
      INSERT INTO tournament_group_allocations (id, tournament_id, stage_id, method, seed, allocations, created_at, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(id, tournamentId, stage_id, method, seed || null, JSON.stringify(allocations), now, user.id).run();
    await logAudit(env22.DB, "tournament_group_allocation", id, "create", null, { stage_id, method, seed, allocations }, user.id, void 0);
    return jsonResponse({ success: true, id, method, allocation_count: allocations.length });
  } catch (e) {
    console.error("Create allocation error:", e);
    return errorResponse("Failed to create allocation", 500);
  }
}, "onRequestPost");
var onRequestPut2 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22, params } = context22;
  const tournamentId = params.id;
  const authResult = await requireAuth(request, env22);
  if (authResult instanceof Response) return authResult;
  const user = authResult;
  const t = await requireTournament(env22, tournamentId);
  if (!t.ok) return t.response;
  try {
    const body = await request.json();
    const { allocation_id, method, seed, allocations } = body;
    if (!allocation_id) return errorResponse("allocation_id is required", 400);
    const now = Math.floor(Date.now() / 1e3);
    const sets = [];
    const values = [];
    if (method != null) {
      sets.push("method = ?");
      values.push(method);
    }
    if (seed != null) {
      sets.push("seed = ?");
      values.push(seed);
    }
    if (allocations != null) {
      sets.push("allocations = ?");
      values.push(JSON.stringify(allocations));
    }
    if (sets.length === 0) return errorResponse("No fields to update", 400);
    sets.push("updated_at = ?");
    values.push(now, allocation_id);
    await env22.DB.prepare(`UPDATE tournament_group_allocations SET ${sets.join(", ")} WHERE id = ?`).bind(...values).run();
    await logAudit(env22.DB, "tournament_group_allocation", allocation_id, "update", null, body, user.id, void 0);
    return jsonResponse({ success: true, id: allocation_id });
  } catch (e) {
    console.error("Update allocation error:", e);
    return errorResponse("Failed to update allocation", 500);
  }
}, "onRequestPut");
var onRequestGet3 = /* @__PURE__ */ __name2(async (context22) => {
  const { env: env22, params } = context22;
  const tournamentId = params.id;
  const t = await requireTournament(env22, tournamentId);
  if (!t.ok) return t.response;
  try {
    const groups = await env22.DB.prepare(
      "SELECT * FROM tournament_groups WHERE tournament_id = ? ORDER BY display_order ASC, group_name ASC"
    ).bind(tournamentId).all();
    return jsonResponse({ groups: groups.results });
  } catch (e) {
    console.error("Get groups error:", e);
    return errorResponse("Failed to fetch groups", 500);
  }
}, "onRequestGet");
var onRequestPost3 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22, params } = context22;
  const tournamentId = params.id;
  const authResult = await requireAuth(request, env22);
  if (authResult instanceof Response) return authResult;
  const user = authResult;
  const t = await requireTournament(env22, tournamentId);
  if (!t.ok) return t.response;
  try {
    const body = await request.json();
    const { stage_id, group_name, display_order } = body;
    if (!stage_id || !group_name) {
      return errorResponse("stage_id and group_name are required", 400);
    }
    const s = await requireStage2(env22, tournamentId, stage_id);
    if (!s.ok) return s.response;
    const id = generateId();
    const now = Math.floor(Date.now() / 1e3);
    await env22.DB.prepare(`
      INSERT INTO tournament_groups (id, tournament_id, stage_id, group_name, display_order, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(id, tournamentId, stage_id, group_name, display_order ?? 0, now, now).run();
    await logAudit(env22.DB, "tournament_group", id, "create", null, body, user.id, void 0);
    return jsonResponse({ success: true, id, group_name });
  } catch (e) {
    console.error("Create group error:", e);
    return errorResponse("Failed to create group", 500);
  }
}, "onRequestPost");
var onRequestGet4 = /* @__PURE__ */ __name2(async (context22) => {
  const { env: env22, params } = context22;
  const tournamentId = params.id;
  const t = await requireTournament(env22, tournamentId);
  if (!t.ok) return t.response;
  const url = new URL(context22.request.url);
  const matchId = url.searchParams.get("match_id");
  const status = url.searchParams.get("status");
  try {
    let query = `
      SELECT mr.*, t.name as team_name, t.initials, t.accent, t.logo_url
      FROM match_results mr
      JOIN teams t ON mr.team_id = t.id
      WHERE mr.match_id IN (SELECT id FROM matches WHERE tournament_id = ?)
    `;
    const params2 = [tournamentId];
    if (matchId) {
      query += " AND mr.match_id = ?";
      params2.push(matchId);
    }
    if (status) {
      query += " AND mr.status = ?";
      params2.push(status);
    }
    query += " ORDER BY mr.placement ASC";
    const results = await env22.DB.prepare(query).bind(...params2).all();
    return jsonResponse({ match_results: results.results });
  } catch (e) {
    console.error("Get match results error:", e);
    return errorResponse("Failed to fetch match results", 500);
  }
}, "onRequestGet");
var onRequestGet5 = /* @__PURE__ */ __name2(async (context22) => {
  const { env: env22, params } = context22;
  const tournamentId = params.id;
  const t = await requireTournament(env22, tournamentId);
  if (!t.ok) return t.response;
  const url = new URL(context22.request.url);
  const stageId = url.searchParams.get("stage_id");
  const groupId = url.searchParams.get("group_id");
  const status = url.searchParams.get("status");
  try {
    let query = `
      SELECT m.*, s.stage_name, g.group_name
      FROM matches m
      LEFT JOIN tournament_stages s ON m.stage_id = s.id
      LEFT JOIN tournament_groups g ON m.group_id = g.id
      WHERE m.tournament_id = ?
    `;
    const params2 = [tournamentId];
    if (stageId) {
      query += " AND m.stage_id = ?";
      params2.push(stageId);
    }
    if (groupId) {
      query += " AND m.group_id = ?";
      params2.push(groupId);
    }
    if (status) {
      query += " AND m.status = ?";
      params2.push(status);
    }
    query += " ORDER BY m.match_number ASC";
    const matches = await env22.DB.prepare(query).bind(...params2).all();
    return jsonResponse({ matches: matches.results });
  } catch (e) {
    console.error("Get matches error:", e);
    return errorResponse("Failed to fetch matches", 500);
  }
}, "onRequestGet");
var onRequestPost4 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22, params } = context22;
  const tournamentId = params.id;
  const authResult = await requireAuth(request, env22);
  if (authResult instanceof Response) return authResult;
  const user = authResult;
  const t = await requireTournament(env22, tournamentId);
  if (!t.ok) return t.response;
  try {
    const body = await request.json();
    const { stage_id, group_id, match_number, date, map, status } = body;
    if (!match_number || !date || !map) {
      return errorResponse("match_number, date and map are required", 400);
    }
    if (stage_id) {
      const s = await requireStage(env22, tournamentId, stage_id);
      if (!s.ok) return s.response;
    }
    const id = generateId();
    const now = Math.floor(Date.now() / 1e3);
    await env22.DB.prepare(`
      INSERT INTO matches (id, tournament_id, stage_id, group_id, match_number, date, map, status, published, created_at, updated_at, created_by, updated_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)
    `).bind(id, tournamentId, stage_id || null, group_id || null, match_number, date, map, status || "scheduled", now, now, user.id, user.id).run();
    await logAudit(env22.DB, "match", id, "create", null, body, user.id, void 0);
    return jsonResponse({ success: true, id, match_number });
  } catch (e) {
    console.error("Create match error:", e);
    return errorResponse("Failed to create match", 500);
  }
}, "onRequestPost");
var onRequestPost5 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22, params } = context22;
  const tournamentId = params.id;
  const authResult = await requireAuth(request, env22);
  if (authResult instanceof Response) return authResult;
  const user = authResult;
  const t = await requireTournament(env22, tournamentId);
  if (!t.ok) return t.response;
  try {
    const body = await request.json();
    const { stage_id, preview = false } = body;
    if (!stage_id) return errorResponse("stage_id is required", 400);
    const s = await requireStage2(env22, tournamentId, stage_id);
    if (!s.ok) return s.response;
    const now = Math.floor(Date.now() / 1e3);
    if (preview) {
      return jsonResponse({
        preview: true,
        stage_id,
        message: "Preview mode: no records written"
      });
    }
    const runId = generateId();
    await env22.DB.prepare(`
      INSERT INTO tournament_progression_runs (id, tournament_id, stage_id, rule_id, advanced_at, advanced_count, preview, created_by)
      VALUES (?, ?, ?, ?, ?, ?, 0, ?)
    `).bind(runId, tournamentId, stage_id, null, now, 0, user.id).run();
    await logAudit(env22.DB, "tournament_progression_preview", runId, "preview", null, { stage_id }, user.id, void 0);
    return jsonResponse({ success: true, run_id: runId, preview: false });
  } catch (e) {
    console.error("Preview error:", e);
    return errorResponse("Failed to preview", 500);
  }
}, "onRequestPost");
var onRequestGet6 = /* @__PURE__ */ __name2(async (context22) => {
  const { env: env22, params } = context22;
  const tournamentId = params.id;
  const t = await requireTournament(env22, tournamentId);
  if (!t.ok) return t.response;
  try {
    const rules = await env22.DB.prepare(
      "SELECT * FROM tournament_progression_rules WHERE tournament_id = ? ORDER BY from_stage_id, to_stage_id"
    ).bind(tournamentId).all();
    return jsonResponse({
      progression_rules: rules.results.map((r) => ({
        ...r,
        tie_breakers: r.tie_breakers ? JSON.parse(r.tie_breakers) : [],
        sources: []
      }))
    });
  } catch (e) {
    console.error("Get progression rules error:", e);
    return errorResponse("Failed to fetch progression rules", 500);
  }
}, "onRequestGet");
var onRequestPost6 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22, params } = context22;
  const tournamentId = params.id;
  const authResult = await requireAuth(request, env22);
  if (authResult instanceof Response) return authResult;
  const user = authResult;
  const t = await requireTournament(env22, tournamentId);
  if (!t.ok) return t.response;
  try {
    const body = await request.json();
    const { from_stage_id, to_stage_id, advance_count, condition_type, group_id, wildcard_count, tie_breakers } = body;
    if (!from_stage_id || !to_stage_id || !advance_count || !condition_type) {
      return errorResponse("from_stage_id, to_stage_id, advance_count and condition_type are required", 400);
    }
    const id = generateId();
    const now = Math.floor(Date.now() / 1e3);
    await env22.DB.prepare(`
      INSERT INTO tournament_progression_rules (id, tournament_id, from_stage_id, to_stage_id, advance_count, condition_type, group_id, wildcard_count, tie_breakers, created_at, updated_at, created_by, updated_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(id, tournamentId, from_stage_id, to_stage_id, advance_count, condition_type, group_id || null, wildcard_count || 0, tie_breakers ? JSON.stringify(tie_breakers) : null, now, now, user.id, user.id).run();
    await logAudit(env22.DB, "tournament_progression_rule", id, "create", null, body, user.id, void 0);
    return jsonResponse({ success: true, id });
  } catch (e) {
    console.error("Create progression rule error:", e);
    return errorResponse("Failed to create progression rule", 500);
  }
}, "onRequestPost");
var onRequestGet7 = /* @__PURE__ */ __name2(async (context22) => {
  const { env: env22, params } = context22;
  const tournamentId = params.id;
  const t = await requireTournament(env22, tournamentId);
  if (!t.ok) return t.response;
  const url = new URL(context22.request.url);
  const limit = parseInt(url.searchParams.get("limit") || "20");
  const offset = parseInt(url.searchParams.get("offset") || "0");
  try {
    const runs = await env22.DB.prepare(`
      SELECT pr.*, au.name as user_name
      FROM tournament_progression_runs pr
      LEFT JOIN admin_users au ON pr.created_by = au.id
      WHERE pr.tournament_id = ?
      ORDER BY pr.advanced_at DESC
      LIMIT ? OFFSET ?
    `).bind(tournamentId, limit, offset).all();
    const count32 = await env22.DB.prepare(
      "SELECT COUNT(*) as c FROM tournament_progression_runs WHERE tournament_id = ?"
    ).bind(tournamentId).first();
    return jsonResponse({
      progression_runs: runs.results,
      total: count32?.c || 0,
      limit,
      offset
    });
  } catch (e) {
    console.error("Get progression runs error:", e);
    return errorResponse("Failed to fetch progression runs", 500);
  }
}, "onRequestGet");
var onRequestPost7 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22, params } = context22;
  const tournamentId = params.id;
  const authResult = await requireAuth(request, env22);
  if (authResult instanceof Response) return authResult;
  const user = authResult;
  const t = await requireTournament(env22, tournamentId);
  if (!t.ok) return t.response;
  try {
    const body = await request.json();
    const { standings, force = false } = body;
    if (!Array.isArray(standings) || standings.length === 0) {
      return errorResponse("standings array is required", 400);
    }
    const now = Math.floor(Date.now() / 1e3);
    let updated = 0;
    for (const entry of standings) {
      const { team_id, rank, matches_played, wwcd_count, placement_points_total, elimination_points_total, total_points, recent_form, rank_movement } = entry;
      if (!team_id || rank == null) continue;
      await env22.DB.prepare(`
        INSERT INTO overall_standings (id, tournament_id, team_id, rank, matches_played, wwcd_count, placement_points_total, elimination_points_total, total_points, recent_form, rank_movement, calculated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(tournament_id, team_id) DO UPDATE SET
          rank = excluded.rank,
          matches_played = excluded.matches_played,
          wwcd_count = excluded.wwcd_count,
          placement_points_total = excluded.placement_points_total,
          elimination_points_total = excluded.elimination_points_total,
          total_points = excluded.total_points,
          recent_form = excluded.recent_form,
          rank_movement = excluded.rank_movement,
          calculated_at = excluded.calculated_at
      `).bind(
        `os-${tournamentId}-${team_id}`,
        tournamentId,
        team_id,
        rank,
        matches_played ?? 0,
        wwcd_count ?? 0,
        placement_points_total ?? 0,
        elimination_points_total ?? 0,
        total_points ?? 0,
        recent_form ? JSON.stringify(recent_form) : null,
        rank_movement ?? 0,
        now
      ).run();
      updated++;
    }
    await logAudit(env22.DB, "overall_standings", tournamentId, "recalculate", null, { count: updated, force }, user.id, void 0);
    return jsonResponse({ success: true, updated });
  } catch (e) {
    console.error("Recalculate standings error:", e);
    return errorResponse("Failed to recalculate standings", 500);
  }
}, "onRequestPost");
var onRequestGet8 = /* @__PURE__ */ __name2(async () => {
  return errorResponse("Use /api/admin/tournaments/[id]/matches instead", 404);
}, "onRequestGet");
var onRequestGet9 = /* @__PURE__ */ __name2(async (context22) => {
  const { env: env22, params } = context22;
  const tournamentId = params.id;
  const t = await requireTournament(env22, tournamentId);
  if (!t.ok) return t.response;
  try {
    const seeds = await env22.DB.prepare(`
      SELECT ts.*, t.name as team_name, t.initials, t.accent
      FROM tournament_seeds ts
      JOIN teams t ON ts.team_id = t.id
      WHERE ts.tournament_id = ?
      ORDER BY ts.stage_id, ts.group_id, ts.seed_number
    `).bind(tournamentId).all();
    return jsonResponse({ seeds: seeds.results });
  } catch (e) {
    console.error("Get seeds error:", e);
    return errorResponse("Failed to fetch seeds", 500);
  }
}, "onRequestGet");
var onRequestPost8 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22, params } = context22;
  const tournamentId = params.id;
  const authResult = await requireAuth(request, env22);
  if (authResult instanceof Response) return authResult;
  const user = authResult;
  const t = await requireTournament(env22, tournamentId);
  if (!t.ok) return t.response;
  try {
    const body = await request.json();
    const { seeds, stage_id } = body;
    if (!Array.isArray(seeds)) return errorResponse("seeds array is required", 400);
    const now = Math.floor(Date.now() / 1e3);
    const stageIds = /* @__PURE__ */ new Set();
    const groupIds = /* @__PURE__ */ new Set();
    const teamIds = /* @__PURE__ */ new Set();
    const stages = await env22.DB.prepare("SELECT id FROM tournament_stages WHERE tournament_id = ?").bind(tournamentId).all();
    stages.results.forEach((s) => stageIds.add(s.id));
    const groups = await env22.DB.prepare("SELECT id FROM tournament_groups WHERE tournament_id = ?").bind(tournamentId).all();
    groups.results.forEach((g) => groupIds.add(g.id));
    const teams = await env22.DB.prepare("SELECT id FROM teams").bind().all();
    teams.results.forEach((tm) => teamIds.add(tm.id));
    const seenSlots = /* @__PURE__ */ new Set();
    const seenTeamStage = /* @__PURE__ */ new Set();
    for (const seed of seeds) {
      if (!seed.team_id || !seed.seed_number) return errorResponse("Each seed needs team_id and seed_number", 400);
      if (!teamIds.has(seed.team_id)) return errorResponse(`Team ${seed.team_id} not found`, 400);
      if (seed.stage_id && !stageIds.has(seed.stage_id)) return errorResponse(`Stage ${seed.stage_id} not found`, 400);
      if (seed.group_id && !groupIds.has(seed.group_id)) return errorResponse(`Group ${seed.group_id} not found`, 400);
      const slotKey = `${seed.stage_id ?? ""}|${seed.group_id ?? ""}|${seed.seed_number}`;
      if (seenSlots.has(slotKey)) return errorResponse(`Duplicate seed number ${seed.seed_number} for this stage/group`, 400);
      seenSlots.add(slotKey);
      const teamStageKey = `${seed.team_id}|${seed.stage_id ?? ""}`;
      if (seenTeamStage.has(teamStageKey)) return errorResponse(`Team already seeded in this stage`, 400);
      seenTeamStage.add(teamStageKey);
    }
    if (stage_id) {
      await env22.DB.prepare("DELETE FROM tournament_seeds WHERE tournament_id = ? AND stage_id = ?").bind(tournamentId, stage_id).run();
    } else {
      await env22.DB.prepare("DELETE FROM tournament_seeds WHERE tournament_id = ?").bind(tournamentId).run();
    }
    for (const seed of seeds) {
      await env22.DB.prepare(`
        INSERT INTO tournament_seeds (id, tournament_id, stage_id, group_id, team_id, seed_number, created_at, updated_at, created_by, updated_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(generateId(), tournamentId, seed.stage_id || null, seed.group_id || null, seed.team_id, seed.seed_number, now, now, user.id, user.id).run();
    }
    await logAudit(env22.DB, "tournament_seeds", tournamentId, "update", null, { stage_id, seed_count: seeds.length }, user.id, void 0);
    return jsonResponse({ success: true, seed_count: seeds.length });
  } catch (e) {
    console.error("Save seeds error:", e);
    return errorResponse("Failed to save seeds", 500);
  }
}, "onRequestPost");
var onRequestGet10 = /* @__PURE__ */ __name2(async (context22) => {
  const { env: env22, params } = context22;
  const tournamentId = params.id;
  const t = await requireTournament(env22, tournamentId);
  if (!t.ok) return t.response;
  try {
    const stages = await env22.DB.prepare(
      "SELECT * FROM tournament_stages WHERE tournament_id = ? ORDER BY display_order ASC, stage_name ASC"
    ).bind(tournamentId).all();
    return jsonResponse({ stages: stages.results });
  } catch (e) {
    console.error("Get stages error:", e);
    return errorResponse("Failed to fetch stages", 500);
  }
}, "onRequestGet");
var onRequestPost9 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22, params } = context22;
  const tournamentId = params.id;
  const authResult = await requireAuth(request, env22);
  if (authResult instanceof Response) return authResult;
  const user = authResult;
  const t = await requireTournament(env22, tournamentId);
  if (!t.ok) return t.response;
  try {
    const body = await request.json();
    const { stage_name, start_date, end_date, date_label, detail, display_order } = body;
    if (!stage_name || !start_date) {
      return errorResponse("stage_name and start_date are required", 400);
    }
    const id = generateId();
    const now = Math.floor(Date.now() / 1e3);
    await env22.DB.prepare(`
      INSERT INTO tournament_stages (id, tournament_id, stage_name, start_date, end_date, date_label, detail, display_order, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(id, tournamentId, stage_name, start_date, end_date || null, date_label || null, detail || null, display_order ?? 0, now, now).run();
    await logAudit(env22.DB, "tournament_stage", id, "create", null, body, user.id, void 0);
    return jsonResponse({ success: true, id, stage_name });
  } catch (e) {
    console.error("Create stage error:", e);
    return errorResponse("Failed to create stage", 500);
  }
}, "onRequestPost");
var onRequestGet11 = /* @__PURE__ */ __name2(async (context22) => {
  const { env: env22, params } = context22;
  const tournamentId = params.id;
  const t = await requireTournament(env22, tournamentId);
  if (!t.ok) return t.response;
  try {
    const tournament = await env22.DB.prepare(
      "SELECT * FROM tournaments WHERE id = ?"
    ).bind(tournamentId).first();
    const stages = await env22.DB.prepare(
      "SELECT * FROM tournament_stages WHERE tournament_id = ? ORDER BY display_order"
    ).bind(tournamentId).all();
    const groups = await env22.DB.prepare(
      "SELECT * FROM tournament_groups WHERE tournament_id = ? ORDER BY display_order"
    ).bind(tournamentId).all();
    const scoringRules = await env22.DB.prepare(
      "SELECT * FROM tournament_scoring_rules WHERE tournament_id = ?"
    ).bind(tournamentId).first();
    const teams = await env22.DB.prepare(
      "SELECT * FROM teams WHERE organization_id IS NOT NULL OR game = ? ORDER BY name"
    ).bind(t.tournament.game).all();
    const prizes = await env22.DB.prepare(
      "SELECT * FROM tournament_prizes WHERE tournament_id = ? ORDER BY place"
    ).bind(tournamentId).all();
    const awards = await env22.DB.prepare(
      "SELECT * FROM tournament_awards WHERE tournament_id = ?"
    ).bind(tournamentId).all();
    const tabs = await env22.DB.prepare(
      "SELECT * FROM tournament_tabs WHERE tournament_id = ? ORDER BY display_order"
    ).bind(tournamentId).all();
    return jsonResponse({
      tournament: {
        ...tournament,
        reference_urls: tournament.reference_urls ? JSON.parse(tournament.reference_urls) : [],
        stages: stages.results,
        groups: groups.results,
        scoring_rules: scoringRules ? {
          ...scoringRules,
          placement_points_by_rank: JSON.parse(scoringRules.placement_points_by_rank || "{}"),
          tie_breakers: scoringRules.tie_breakers ? JSON.parse(scoringRules.tie_breakers) : []
        } : null,
        teams: teams.results,
        prizes: prizes.results,
        awards: awards.results,
        tabs: tabs.results
      }
    });
  } catch (e) {
    console.error("Get tournament error:", e);
    return errorResponse("Failed to fetch tournament", 500);
  }
}, "onRequestGet");
var onRequestPut3 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22, params } = context22;
  const tournamentId = params.id;
  const authResult = await requireAuth(request, env22);
  if (authResult instanceof Response) return authResult;
  const user = authResult;
  const t = await requireTournament(env22, tournamentId);
  if (!t.ok) return t.response;
  try {
    const body = await request.json();
    const now = Math.floor(Date.now() / 1e3);
    const allowed = [
      "name",
      "edition_label",
      "archive_series",
      "archive_year",
      "is_archive_edition",
      "game",
      "date",
      "start_date",
      "end_date",
      "location",
      "prize",
      "status",
      "color",
      "source_url",
      "source_label",
      "last_verified_at",
      "data_status",
      "data_notes",
      "as_of",
      "reference_urls",
      "teams_count",
      "tier",
      "winner",
      "runner_up",
      "points",
      "description",
      "mark",
      "logo_url",
      "organizer",
      "format",
      "format_detail",
      "broadcast",
      "stages_count",
      "matches_count",
      "third_place",
      "season",
      "competition_mode",
      "event_type",
      "confirmed_teams",
      "published"
    ];
    const sets = [];
    const values = [];
    for (const key of allowed) {
      if (key in body) {
        sets.push(`${key} = ?`);
        let val = body[key];
        if (key === "reference_urls" && Array.isArray(val)) val = JSON.stringify(val);
        if (key === "is_archive_edition" || key === "published") val = val ? 1 : 0;
        values.push(val);
      }
    }
    if (sets.length === 0) return errorResponse("No fields to update", 400);
    sets.push("updated_at = ?", "updated_by = ?");
    values.push(now, user.id, tournamentId);
    await env22.DB.prepare(
      `UPDATE tournaments SET ${sets.join(", ")} WHERE id = ?`
    ).bind(...values).run();
    if (body.scoring_rules) {
      const { elimination_points_per_finish, placement_points_by_rank, tie_breakers, notes } = body.scoring_rules;
      await env22.DB.prepare(`
        INSERT INTO tournament_scoring_rules (tournament_id, elimination_points_per_finish, placement_points_by_rank, tie_breakers, notes, updated_at, updated_by)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(tournament_id) DO UPDATE SET
          elimination_points_per_finish = excluded.elimination_points_per_finish,
          placement_points_by_rank = excluded.placement_points_by_rank,
          tie_breakers = excluded.tie_breakers,
          notes = excluded.notes,
          updated_at = excluded.updated_at,
          updated_by = excluded.updated_by
      `).bind(tournamentId, elimination_points_per_finish ?? 1, JSON.stringify(placement_points_by_rank ?? {}), tie_breakers ? JSON.stringify(tie_breakers) : null, notes, now, user.id).run();
    }
    await logAudit(env22.DB, "tournament", tournamentId, "update", t.tournament, body, user.id, void 0);
    return jsonResponse({ success: true, id: tournamentId });
  } catch (e) {
    console.error("Update tournament error:", e);
    return errorResponse("Failed to update tournament", 500);
  }
}, "onRequestPut");
var onRequestDelete2 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22, params } = context22;
  const tournamentId = params.id;
  const authResult = await requireAuth(request, env22);
  if (authResult instanceof Response) return authResult;
  const user = authResult;
  const t = await requireTournament(env22, tournamentId);
  if (!t.ok) return t.response;
  try {
    await env22.DB.prepare("DELETE FROM tournaments WHERE id = ?").bind(tournamentId).run();
    await logAudit(env22.DB, "tournament", tournamentId, "delete", t.tournament, null, user.id, void 0);
    return jsonResponse({ success: true });
  } catch (e) {
    console.error("Delete tournament error:", e);
    return errorResponse("Failed to delete tournament", 500);
  }
}, "onRequestDelete");
var onRequestGet12 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22 } = context22;
  const url = new URL(request.url);
  try {
    const game = url.searchParams.get("game");
    const region = url.searchParams.get("region");
    const limit = parseInt(url.searchParams.get("limit") || "100");
    const offset = parseInt(url.searchParams.get("offset") || "0");
    let query = "SELECT * FROM teams WHERE 1=1";
    const params = [];
    if (game) {
      query += " AND game = ?";
      params.push(game);
    }
    if (region) {
      query += " AND region = ?";
      params.push(region);
    }
    query += " AND published = 1";
    query += " ORDER BY rank ASC NULLS LAST LIMIT ? OFFSET ?";
    params.push(limit, offset);
    const { results } = await env22.DB.prepare(query).bind(...params).all();
    const teams = results.map((t) => ({
      ...t,
      highlights: t.highlights ? JSON.parse(t.highlights) : []
    }));
    return jsonResponse({ teams });
  } catch (e) {
    console.error("Get teams error:", e);
    return errorResponse("Failed to fetch teams", 500);
  }
}, "onRequestGet");
var onRequestGet13 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22 } = context22;
  const url = new URL(request.url);
  try {
    const game = url.searchParams.get("game");
    const region = url.searchParams.get("region");
    const limit = parseInt(url.searchParams.get("limit") || "100");
    const offset = parseInt(url.searchParams.get("offset") || "0");
    let query = "SELECT * FROM teams WHERE 1=1";
    const params = [];
    if (game) {
      query += " AND game = ?";
      params.push(game);
    }
    if (region) {
      query += " AND region = ?";
      params.push(region);
    }
    query += " AND published = 1";
    query += " ORDER BY rank ASC NULLS LAST LIMIT ? OFFSET ?";
    params.push(limit, offset);
    const { results } = await env22.DB.prepare(query).bind(...params).all();
    const teams = results.map((t) => ({
      ...t,
      highlights: t.highlights ? JSON.parse(t.highlights) : []
    }));
    return jsonResponse({ teams });
  } catch (e) {
    console.error("Get teams error:", e);
    return errorResponse("Failed to fetch teams", 500);
  }
}, "onRequestGet");
var onRequestGet14 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22 } = context22;
  const authResult = await requireAuth(request, env22);
  if (authResult instanceof Response) {
    return authResult;
  }
  try {
    const url = new URL(request.url);
    const entityType = url.searchParams.get("entity_type");
    const entityId = url.searchParams.get("entity_id");
    const userId = url.searchParams.get("user_id");
    const limit = parseInt(url.searchParams.get("limit") || "100");
    const offset = parseInt(url.searchParams.get("offset") || "0");
    let query = `
      SELECT al.*, au.name as user_name, au.email as user_email
      FROM audit_logs al
      LEFT JOIN admin_users au ON al.user_id = au.id
      WHERE 1=1
    `;
    const queryParams = [];
    if (entityType) {
      query += " AND al.entity_type = ?";
      queryParams.push(entityType);
    }
    if (entityId) {
      query += " AND al.entity_id = ?";
      queryParams.push(entityId);
    }
    if (userId) {
      query += " AND al.user_id = ?";
      queryParams.push(userId);
    }
    query += " ORDER BY al.created_at DESC LIMIT ? OFFSET ?";
    queryParams.push(limit, offset);
    const { results } = await env22.DB.prepare(query).bind(...queryParams).all();
    const logs = results.map((log32) => ({
      ...log32,
      old_values: log32.old_values ? JSON.parse(log32.old_values) : null,
      new_values: log32.new_values ? JSON.parse(log32.new_values) : null
    }));
    return jsonResponse({ logs });
  } catch (e) {
    console.error("Get audit logs error:", e);
    return errorResponse("Failed to fetch audit logs", 500);
  }
}, "onRequestGet");
var onRequestGet15 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22 } = context22;
  const authResult = await requireAuth(request, env22);
  if (authResult instanceof Response) {
    return authResult;
  }
  try {
    const [
      tournamentsCount,
      teamsCount,
      playersCount,
      matchesCount,
      publishedTournaments,
      liveTournaments,
      upcomingTournaments,
      completedTournaments,
      pendingResults
    ] = await Promise.all([
      env22.DB.prepare("SELECT COUNT(*) as count FROM tournaments").bind().first(),
      env22.DB.prepare("SELECT COUNT(*) as count FROM teams").bind().first(),
      env22.DB.prepare("SELECT COUNT(*) as count FROM players").bind().first(),
      env22.DB.prepare("SELECT COUNT(*) as count FROM matches").bind().first(),
      env22.DB.prepare("SELECT COUNT(*) as count FROM tournaments WHERE published = 1").bind().first(),
      env22.DB.prepare('SELECT COUNT(*) as count FROM tournaments WHERE status = "Live now"').bind().first(),
      env22.DB.prepare('SELECT COUNT(*) as count FROM tournaments WHERE status = "Upcoming"').bind().first(),
      env22.DB.prepare('SELECT COUNT(*) as count FROM tournaments WHERE status = "Completed"').bind().first(),
      env22.DB.prepare('SELECT COUNT(*) as count FROM match_results WHERE status = "draft"').bind().first()
    ]);
    const recentActivity = await env22.DB.prepare(`
      SELECT al.*, au.name as user_name
      FROM audit_logs al
      LEFT JOIN admin_users au ON al.user_id = au.id
      ORDER BY al.created_at DESC
      LIMIT 10
    `).bind().all();
    const activity = recentActivity.results.map((log32) => ({
      ...log32,
      old_values: log32.old_values ? JSON.parse(log32.old_values) : null,
      new_values: log32.new_values ? JSON.parse(log32.new_values) : null
    }));
    return jsonResponse({
      stats: {
        tournaments: tournamentsCount?.count || 0,
        teams: teamsCount?.count || 0,
        players: playersCount?.count || 0,
        matches: matchesCount?.count || 0,
        published_tournaments: publishedTournaments?.count || 0,
        live_tournaments: liveTournaments?.count || 0,
        upcoming_tournaments: upcomingTournaments?.count || 0,
        completed_tournaments: completedTournaments?.count || 0,
        pending_results: pendingResults?.count || 0
      },
      recent_activity: activity
    });
  } catch (e) {
    console.error("Dashboard stats error:", e);
    return errorResponse("Failed to fetch dashboard stats", 500);
  }
}, "onRequestGet");
var onRequestGet16 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22, params } = context22;
  const articleId = params.id;
  try {
    if (articleId) {
      const article = await env22.DB.prepare(
        "SELECT * FROM news_articles WHERE id = ?"
      ).bind(articleId).first();
      if (!article) {
        return errorResponse("Article not found", 404);
      }
      return jsonResponse({ article });
    }
    const url = new URL(request.url);
    const published = url.searchParams.get("published");
    const limit = parseInt(url.searchParams.get("limit") || "50");
    const offset = parseInt(url.searchParams.get("offset") || "0");
    let query = "SELECT * FROM news_articles WHERE 1=1";
    const queryParams = [];
    if (published !== null) {
      query += " AND published = ?";
      queryParams.push(published === "true" ? 1 : 0);
    }
    query += " ORDER BY date DESC LIMIT ? OFFSET ?";
    queryParams.push(limit, offset);
    const { results } = await env22.DB.prepare(query).bind(...queryParams).all();
    return jsonResponse({ articles: results });
  } catch (e) {
    console.error("Get news error:", e);
    return errorResponse("Failed to fetch news", 500);
  }
}, "onRequestGet");
var onRequestPost10 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22 } = context22;
  const authResult = await requireAuth(request, env22);
  if (authResult instanceof Response) {
    return authResult;
  }
  const user = authResult;
  try {
    const body = await request.json();
    const {
      id,
      title: title22,
      category,
      date,
      read_time,
      summary,
      content,
      source_url,
      source_label,
      image_url,
      published
    } = body;
    if (!id || !title22 || !category || !date || !summary || !source_url || !source_label) {
      return errorResponse("Missing required fields", 400);
    }
    const existing = await env22.DB.prepare("SELECT * FROM news_articles WHERE id = ?").bind(id).first();
    const isUpdate = !!existing;
    const now = Math.floor(Date.now() / 1e3);
    const publishedInt = published ? 1 : 0;
    if (isUpdate) {
      await env22.DB.prepare(`
        UPDATE news_articles SET
          title = ?, category = ?, date = ?, read_time = ?, summary = ?,
          content = ?, source_url = ?, source_label = ?, image_url = ?,
          published = ?, updated_at = ?, updated_by = ?
        WHERE id = ?
      `).bind(
        title22,
        category,
        date,
        read_time,
        summary,
        content,
        source_url,
        source_label,
        image_url,
        publishedInt,
        now,
        user.id,
        id
      ).run();
      await logAudit(env22.DB, "news", id, "update", existing, body, user.id, request);
    } else {
      await env22.DB.prepare(`
        INSERT INTO news_articles (
          id, title, category, date, read_time, summary, content,
          source_url, source_label, image_url, published, created_at, updated_at, created_by, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        id,
        title22,
        category,
        date,
        read_time,
        summary,
        content,
        source_url,
        source_label,
        image_url,
        publishedInt,
        now,
        now,
        user.id,
        user.id
      ).run();
      await logAudit(env22.DB, "news", id, "create", null, body, user.id, request);
    }
    return jsonResponse({ success: true, id });
  } catch (e) {
    console.error("Save news error:", e);
    return errorResponse("Failed to save news", 500);
  }
}, "onRequestPost");
var onRequestDelete3 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22, params } = context22;
  const articleId = params.id;
  const authResult = await requireAuth(request, env22);
  if (authResult instanceof Response) {
    return authResult;
  }
  const user = authResult;
  try {
    const existing = await env22.DB.prepare("SELECT * FROM news_articles WHERE id = ?").bind(articleId).first();
    if (!existing) {
      return errorResponse("Article not found", 404);
    }
    await env22.DB.prepare("DELETE FROM news_articles WHERE id = ?").bind(articleId).run();
    await logAudit(env22.DB, "news", articleId, "delete", existing, null, user.id, request);
    return jsonResponse({ success: true });
  } catch (e) {
    console.error("Delete news error:", e);
    return errorResponse("Failed to delete article", 500);
  }
}, "onRequestDelete");
var onRequestGet17 = /* @__PURE__ */ __name2(async (context22) => {
  const { env: env22, params } = context22;
  const playerId = params.id;
  try {
    const player = await env22.DB.prepare(
      "SELECT * FROM players WHERE id = ?"
    ).bind(playerId).first();
    if (!player) {
      return errorResponse("Player not found", 404);
    }
    return jsonResponse({
      player: {
        ...player,
        aliases: player.aliases ? JSON.parse(player.aliases) : []
      }
    });
  } catch (e) {
    console.error("Get player error:", e);
    return errorResponse("Failed to fetch player", 500);
  }
}, "onRequestGet");
var onRequestPost11 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22 } = context22;
  const authResult = await requireAuth(request, env22);
  if (authResult instanceof Response) {
    return authResult;
  }
  const user = authResult;
  try {
    const body = await request.json();
    const {
      id,
      name,
      aliases,
      current_team_id,
      role,
      nationality,
      date_of_birth,
      logo_url
    } = body;
    if (!id || !name) {
      return errorResponse("Missing required fields", 400);
    }
    const existing = await env22.DB.prepare("SELECT * FROM players WHERE id = ?").bind(id).first();
    const isUpdate = !!existing;
    const now = Math.floor(Date.now() / 1e3);
    const aliasesJson = aliases ? JSON.stringify(aliases) : null;
    if (isUpdate) {
      await env22.DB.prepare(`
        UPDATE players SET
          name = ?, aliases = ?, current_team_id = ?, role = ?, nationality = ?,
          date_of_birth = ?, logo_url = ?, updated_at = ?, updated_by = ?
        WHERE id = ?
      `).bind(
        name,
        aliasesJson,
        current_team_id,
        role,
        nationality,
        date_of_birth,
        logo_url,
        now,
        user.id,
        id
      ).run();
      await logAudit(env22.DB, "player", id, "update", existing, body, user.id, request);
    } else {
      await env22.DB.prepare(`
        INSERT INTO players (
          id, name, aliases, current_team_id, role, nationality, 
          date_of_birth, logo_url, created_at, updated_at, created_by, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        id,
        name,
        aliasesJson,
        current_team_id,
        role,
        nationality,
        date_of_birth,
        logo_url,
        now,
        now,
        user.id,
        user.id
      ).run();
      await logAudit(env22.DB, "player", id, "create", null, body, user.id, request);
    }
    return jsonResponse({ success: true, id });
  } catch (e) {
    console.error("Save player error:", e);
    return errorResponse("Failed to save player", 500);
  }
}, "onRequestPost");
var onRequestGet18 = /* @__PURE__ */ __name2(async (context22) => {
  const { env: env22, params } = context22;
  const teamId = params.id;
  try {
    const team = await env22.DB.prepare(
      "SELECT * FROM teams WHERE id = ?"
    ).bind(teamId).first();
    if (!team) {
      return errorResponse("Team not found", 404);
    }
    const aliases = await env22.DB.prepare(
      "SELECT * FROM team_aliases WHERE team_id = ? ORDER BY start_date DESC"
    ).bind(teamId).all();
    return jsonResponse({
      team: {
        ...team,
        highlights: team.highlights ? JSON.parse(team.highlights) : [],
        aliases: aliases.results
      }
    });
  } catch (e) {
    console.error("Get team error:", e);
    return errorResponse("Failed to fetch team", 500);
  }
}, "onRequestGet");
var onRequestPost12 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22 } = context22;
  const authResult = await requireAuth(request, env22);
  if (authResult instanceof Response) {
    return authResult;
  }
  const user = authResult;
  try {
    const body = await request.json();
    const {
      id,
      name,
      game,
      region,
      rank,
      points,
      trend,
      initials,
      accent,
      highlights,
      logo_url,
      earnings,
      organization_id,
      aliases
    } = body;
    if (!id || !name || !game || !region || !initials || !accent) {
      return errorResponse("Missing required fields", 400);
    }
    const existing = await env22.DB.prepare("SELECT * FROM teams WHERE id = ?").bind(id).first();
    const isUpdate = !!existing;
    const now = Math.floor(Date.now() / 1e3);
    const highlightsJson = highlights ? JSON.stringify(highlights) : null;
    if (isUpdate) {
      await env22.DB.prepare(`
        UPDATE teams SET
          name = ?, game = ?, region = ?, rank = ?, points = ?, trend = ?,
          initials = ?, accent = ?, highlights = ?, logo_url = ?, earnings = ?,
          organization_id = ?, updated_at = ?, updated_by = ?
        WHERE id = ?
      `).bind(
        name,
        game,
        region,
        rank,
        points,
        trend,
        initials,
        accent,
        highlightsJson,
        logo_url,
        earnings,
        organization_id,
        now,
        user.id,
        id
      ).run();
      await logAudit(env22.DB, "team", id, "update", existing, body, user.id, request);
    } else {
      await env22.DB.prepare(`
        INSERT INTO teams (
          id, name, game, region, rank, points, trend, initials, accent,
          highlights, logo_url, earnings, organization_id, created_at, updated_at, created_by, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        id,
        name,
        game,
        region,
        rank,
        points,
        trend,
        initials,
        accent,
        highlightsJson,
        logo_url,
        earnings,
        organization_id,
        now,
        now,
        user.id,
        user.id
      ).run();
      await logAudit(env22.DB, "team", id, "create", null, body, user.id, request);
    }
    if (Array.isArray(aliases)) {
      await env22.DB.prepare("DELETE FROM team_aliases WHERE team_id = ?").bind(id).run();
      for (const alias of aliases) {
        await env22.DB.prepare(`
          INSERT INTO team_aliases (id, team_id, alias, start_date, end_date, is_primary, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `).bind(generateId(), id, alias.alias, alias.start_date, alias.end_date, alias.is_primary ? 1 : 0, now).run();
      }
    }
    return jsonResponse({ success: true, id });
  } catch (e) {
    console.error("Save team error:", e);
    return errorResponse("Failed to save team", 500);
  }
}, "onRequestPost");
var onRequestPost13 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22 } = context22;
  const authResult = await requireAuth(request, env22);
  if (authResult instanceof Response) {
    return authResult;
  }
  const user = authResult;
  try {
    const body = await request.json();
    const {
      id,
      name,
      edition_label,
      archive_series,
      archive_year,
      is_archive_edition,
      game,
      date,
      start_date,
      end_date,
      location,
      prize,
      status,
      color,
      source_url,
      source_label,
      last_verified_at,
      data_status,
      data_notes,
      as_of,
      reference_urls,
      teams_count,
      tier,
      winner,
      runner_up,
      points,
      description,
      mark,
      logo_url,
      organizer,
      format,
      format_detail,
      broadcast,
      stages_count,
      matches_count,
      third_place,
      season,
      competition_mode,
      event_type,
      confirmed_teams,
      scoring_rules
    } = body;
    if (!id || !name || !game || !date || !location || !prize || !status || !color || !source_url || !source_label || !description || !mark || !organizer || !format || !format_detail || !broadcast) {
      return errorResponse("Missing required fields", 400);
    }
    const existing = await env22.DB.prepare("SELECT * FROM tournaments WHERE id = ?").bind(id).first();
    const isUpdate = !!existing;
    const now = Math.floor(Date.now() / 1e3);
    const referenceUrlsJson = reference_urls ? JSON.stringify(reference_urls) : null;
    if (isUpdate) {
      await env22.DB.prepare(`
        UPDATE tournaments SET
          name = ?, edition_label = ?, archive_series = ?, archive_year = ?,
          is_archive_edition = ?, game = ?, date = ?, start_date = ?, end_date = ?,
          location = ?, prize = ?, status = ?, color = ?, source_url = ?, source_label = ?,
          last_verified_at = ?, data_status = ?, data_notes = ?, as_of = ?,
          reference_urls = ?, teams_count = ?, tier = ?, winner = ?, runner_up = ?,
          points = ?, description = ?, mark = ?, logo_url = ?, organizer = ?,
          format = ?, format_detail = ?, broadcast = ?, stages_count = ?, matches_count = ?,
          third_place = ?, season = ?, competition_mode = ?, event_type = ?,
          confirmed_teams = ?, updated_at = ?, updated_by = ?
        WHERE id = ?
      `).bind(
        name,
        edition_label,
        archive_series,
        archive_year,
        is_archive_edition ? 1 : 0,
        game,
        date,
        start_date,
        end_date,
        location,
        prize,
        status,
        color,
        source_url,
        source_label,
        last_verified_at,
        data_status,
        data_notes,
        as_of,
        referenceUrlsJson,
        teams_count,
        tier,
        winner,
        runner_up,
        points,
        description,
        mark,
        logo_url,
        organizer,
        format,
        format_detail,
        broadcast,
        stages_count,
        matches_count,
        third_place,
        season,
        competition_mode,
        event_type,
        confirmed_teams,
        now,
        user.id,
        id
      ).run();
      await logAudit(env22.DB, "tournament", id, "update", existing, body, user.id, request);
    } else {
      await env22.DB.prepare(`
        INSERT INTO tournaments (
          id, name, edition_label, archive_series, archive_year, is_archive_edition,
          game, date, start_date, end_date, location, prize, status, color,
          source_url, source_label, last_verified_at, data_status, data_notes, as_of,
          reference_urls, teams_count, tier, winner, runner_up, points, description,
          mark, logo_url, organizer, format, format_detail, broadcast, stages_count,
          matches_count, third_place, season, competition_mode, event_type,
          confirmed_teams, created_at, updated_at, created_by, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        id,
        name,
        edition_label,
        archive_series,
        archive_year,
        is_archive_edition ? 1 : 0,
        game,
        date,
        start_date,
        end_date,
        location,
        prize,
        status,
        color,
        source_url,
        source_label,
        last_verified_at,
        data_status,
        data_notes,
        as_of,
        referenceUrlsJson,
        teams_count,
        tier,
        winner,
        runner_up,
        points,
        description,
        mark,
        logo_url,
        organizer,
        format,
        format_detail,
        broadcast,
        stages_count,
        matches_count,
        third_place,
        season,
        competition_mode,
        event_type,
        confirmed_teams,
        now,
        now,
        user.id,
        user.id
      ).run();
      await logAudit(env22.DB, "tournament", id, "create", null, body, user.id, request);
    }
    if (scoring_rules) {
      const { elimination_points_per_finish, placement_points_by_rank, tie_breakers, notes } = scoring_rules;
      const placementJson = JSON.stringify(placement_points_by_rank);
      const tieBreakersJson = tie_breakers ? JSON.stringify(tie_breakers) : null;
      await env22.DB.prepare(`
        INSERT INTO tournament_scoring_rules (tournament_id, elimination_points_per_finish, placement_points_by_rank, tie_breakers, notes, updated_at, updated_by)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(tournament_id) DO UPDATE SET
          elimination_points_per_finish = excluded.elimination_points_per_finish,
          placement_points_by_rank = excluded.placement_points_by_rank,
          tie_breakers = excluded.tie_breakers,
          notes = excluded.notes,
          updated_at = excluded.updated_at,
          updated_by = excluded.updated_by
      `).bind(id, elimination_points_per_finish, placementJson, tieBreakersJson, notes, now, user.id).run();
    }
    return jsonResponse({ success: true, id });
  } catch (e) {
    console.error("Save tournament error:", e);
    return errorResponse("Failed to save tournament", 500);
  }
}, "onRequestPost");
var onRequestPost14 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22 } = context22;
  try {
    const body = await request.json();
    const { email, password } = body;
    if (!email || !password) {
      return errorResponse("Email and password are required", 400);
    }
    const throttleKey = `login:${getClientIP(request)}`;
    if (await isLoginBlocked(env22.DB, throttleKey)) {
      return errorResponse("Too many failed login attempts. Please try again later.", 429);
    }
    const user = await env22.DB.prepare(
      "SELECT * FROM admin_users WHERE email = ?"
    ).bind(email.toLowerCase()).first();
    if (!user) {
      await registerLoginFailure(env22.DB, throttleKey);
      await logAudit(env22.DB, "auth", "login", "failed_login", null, { email }, null, request);
      return errorResponse("Invalid credentials", 401);
    }
    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      await registerLoginFailure(env22.DB, throttleKey);
      await logAudit(env22.DB, "auth", "login", "failed_login", null, { email }, null, request);
      return errorResponse("Invalid credentials", 401);
    }
    if (isLegacyHash(user.password_hash)) {
      try {
        const upgraded = await hashPassword(password);
        await env22.DB.prepare("UPDATE admin_users SET password_hash = ? WHERE id = ?").bind(upgraded, user.id).run();
      } catch (e) {
        console.error("Password hash upgrade failed (login continues):", e);
      }
    }
    await clearLoginAttempts(env22.DB, throttleKey);
    const sessionId = generateSessionId();
    const expiresAt = Math.floor(Date.now() / 1e3) + 60 * 60 * 24 * 7;
    await env22.DB.prepare(`
      INSERT INTO admin_sessions (id, user_id, expires_at, ip_address, user_agent)
      VALUES (?, ?, ?, ?, ?)
    `).bind(
      sessionId,
      user.id,
      expiresAt,
      getClientIP(request),
      request.headers.get("User-Agent")
    ).run();
    const token = await createJWT({ userId: user.id, sessionId }, env22.JWT_SECRET);
    await env22.DB.prepare(
      "UPDATE admin_users SET last_login_at = ? WHERE id = ?"
    ).bind(Math.floor(Date.now() / 1e3), user.id).run();
    await logAudit(env22.DB, "auth", "login", "login", null, { email }, user.id, request);
    const cookie = `admin_session=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${60 * 60 * 24 * 7}`;
    return jsonResponse({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    }, 200, { "Set-Cookie": cookie });
  } catch (e) {
    console.error("Login error:", e);
    return errorResponse("Internal server error", 500);
  }
}, "onRequestPost");
var onRequestPost15 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22 } = context22;
  const authResult = await requireAuth(request, env22);
  if (authResult instanceof Response) {
    return authResult;
  }
  const user = authResult;
  const cookieHeader = request.headers.get("Cookie");
  if (cookieHeader) {
    const cookies = Object.fromEntries(
      cookieHeader.split(";").map((c) => {
        const [key, ...val] = c.split("=");
        return [key.trim(), val.join("=").trim()];
      })
    );
    const sessionToken = cookies["admin_session"];
    if (sessionToken) {
    }
  }
  await logAudit(env22.DB, "auth", "logout", "logout", null, null, user.id, request);
  const cookie = "admin_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0";
  return jsonResponse({ success: true }, 200, { "Set-Cookie": cookie });
}, "onRequestPost");
var onRequestGet19 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22 } = context22;
  const authResult = await requireAuth(request, env22);
  if (authResult instanceof Response) {
    return authResult;
  }
  const user = authResult;
  return jsonResponse({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    }
  });
}, "onRequestGet");
var onRequestGet20 = /* @__PURE__ */ __name2(async (context22) => {
  const { env: env22, params } = context22;
  const teamId = params.id;
  try {
    const team = await env22.DB.prepare(
      "SELECT * FROM teams WHERE id = ? AND published = 1"
    ).bind(teamId).first();
    if (!team) {
      return errorResponse("Team not found", 404);
    }
    const aliases = await env22.DB.prepare(
      "SELECT * FROM team_aliases WHERE team_id = ? ORDER BY start_date DESC"
    ).bind(teamId).all();
    const tournamentHistory = await env22.DB.prepare(`
      SELECT m.tournament_id, tr.name as tournament_name, tr.date, tr.status,
             mr.placement, mr.wwcd, mr.eliminations, mr.placement_points, 
             mr.elimination_points, mr.total_points, mr.status as result_status
      FROM match_results mr
      JOIN matches m ON mr.match_id = m.id
      JOIN tournaments tr ON m.tournament_id = tr.id
      WHERE mr.team_id = ? AND mr.status = 'published'
      ORDER BY tr.date DESC
    `).bind(teamId).all();
    const currentRoster = await env22.DB.prepare(`
      SELECT tr.*, p.name as captain_name
      FROM team_rosters tr
      LEFT JOIN players p ON tr.captain_player_id = p.id
      WHERE tr.team_id = ?
      ORDER BY tr.created_at DESC
      LIMIT 1
    `).bind(teamId).first();
    const players = await env22.DB.prepare(`
      SELECT * FROM players WHERE current_team_id = ? AND published = 1 ORDER BY role
    `).bind(teamId).all();
    const earnings = await env22.DB.prepare(`
      SELECT SUM(CAST(REPLACE(REPLACE(amount, '\u20B9', ''), ',', '') AS REAL)) as total
      FROM tournament_prizes tp
      JOIN tournaments tr ON tp.tournament_id = tr.id
      WHERE tp.team_id = ? AND tp.amount NOT LIKE '%Award%'
    `).bind(teamId).first();
    const result = {
      ...team,
      highlights: team.highlights ? JSON.parse(team.highlights) : [],
      aliases: aliases.results,
      tournament_history: tournamentHistory.results,
      current_roster: currentRoster ? {
        ...currentRoster,
        players: currentRoster.players ? JSON.parse(currentRoster.players) : [],
        substitutes: currentRoster.substitutes ? JSON.parse(currentRoster.substitutes) : []
      } : null,
      players: players.results,
      career_earnings: earnings.total || 0
    };
    return jsonResponse({ team: result });
  } catch (e) {
    console.error("Get team error:", e);
    return errorResponse("Failed to fetch team", 500);
  }
}, "onRequestGet");
var onRequestGet21 = /* @__PURE__ */ __name2(async (context22) => {
  const { env: env22, params } = context22;
  const tournamentId = params.id;
  try {
    const tournament = await env22.DB.prepare(
      "SELECT * FROM tournaments WHERE id = ? AND published = 1"
    ).bind(tournamentId).first();
    if (!tournament) {
      return errorResponse("Tournament not found", 404);
    }
    const stages = await env22.DB.prepare(
      "SELECT * FROM tournament_stages WHERE tournament_id = ? ORDER BY display_order"
    ).bind(tournamentId).all();
    const groups = await env22.DB.prepare(
      "SELECT * FROM tournament_groups WHERE tournament_id = ? ORDER BY display_order"
    ).bind(tournamentId).all();
    const scoringRules = await env22.DB.prepare(
      "SELECT * FROM tournament_scoring_rules WHERE tournament_id = ?"
    ).bind(tournamentId).first();
    const participants = await env22.DB.prepare(`
      SELECT mt.*, t.name as team_name, t.logo_url, t.region, t.accent
      FROM match_teams mt
      JOIN teams t ON mt.team_id = t.id
      JOIN matches m ON mt.match_id = m.id
      WHERE m.tournament_id = ?
      GROUP BY mt.team_id
    `).bind(tournamentId).all();
    const prizes = await env22.DB.prepare(
      "SELECT * FROM tournament_prizes WHERE tournament_id = ?"
    ).bind(tournamentId).all();
    const awards = await env22.DB.prepare(
      "SELECT * FROM tournament_awards WHERE tournament_id = ?"
    ).bind(tournamentId).all();
    const tabs = await env22.DB.prepare(
      "SELECT * FROM tournament_tabs WHERE tournament_id = ? ORDER BY display_order"
    ).bind(tournamentId).all();
    const result = {
      ...tournament,
      reference_urls: tournament.reference_urls ? JSON.parse(tournament.reference_urls) : [],
      stages: stages.results,
      groups: groups.results,
      scoring_rules: scoringRules ? {
        ...scoringRules,
        placement_points_by_rank: JSON.parse(scoringRules.placement_points_by_rank),
        tie_breakers: scoringRules.tie_breakers ? JSON.parse(scoringRules.tie_breakers) : []
      } : null,
      participants: participants.results,
      prizes: prizes.results,
      awards: awards.results,
      tabs: tabs.results
    };
    return jsonResponse({ tournament: result });
  } catch (e) {
    console.error("Get tournament error:", e);
    return errorResponse("Failed to fetch tournament", 500);
  }
}, "onRequestGet");
var onRequestGet22 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22 } = context22;
  const url = new URL(request.url);
  try {
    const limit = parseInt(url.searchParams.get("limit") || "20");
    const offset = parseInt(url.searchParams.get("offset") || "0");
    let query = "SELECT * FROM news_articles WHERE 1=1";
    const params = [];
    query += " AND published = 1";
    query += " ORDER BY date DESC LIMIT ? OFFSET ?";
    params.push(limit, offset);
    const { results } = await env22.DB.prepare(query).bind(...params).all();
    return jsonResponse({ articles: results });
  } catch (e) {
    console.error("Get news error:", e);
    return errorResponse("Failed to fetch news", 500);
  }
}, "onRequestGet");
var onRequestGet23 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22 } = context22;
  const url = new URL(request.url);
  try {
    const teamId = url.searchParams.get("team_id");
    const limit = parseInt(url.searchParams.get("limit") || "100");
    const offset = parseInt(url.searchParams.get("offset") || "0");
    let query = "SELECT * FROM players WHERE 1=1";
    const params = [];
    if (teamId) {
      query += " AND current_team_id = ?";
      params.push(teamId);
    }
    query += " AND published = 1";
    query += " ORDER BY name LIMIT ? OFFSET ?";
    params.push(limit, offset);
    const { results } = await env22.DB.prepare(query).bind(...params).all();
    const players = results.map((p) => ({
      ...p,
      aliases: p.aliases ? JSON.parse(p.aliases) : []
    }));
    return jsonResponse({ players });
  } catch (e) {
    console.error("Get players error:", e);
    return errorResponse("Failed to fetch players", 500);
  }
}, "onRequestGet");
var onRequestGet24 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22 } = context22;
  const url = new URL(request.url);
  try {
    const game = url.searchParams.get("game");
    const region = url.searchParams.get("region");
    const limit = parseInt(url.searchParams.get("limit") || "100");
    const offset = parseInt(url.searchParams.get("offset") || "0");
    let query = "SELECT * FROM teams WHERE 1=1";
    const params = [];
    if (game) {
      query += " AND game = ?";
      params.push(game);
    }
    if (region) {
      query += " AND region = ?";
      params.push(region);
    }
    query += " AND published = 1";
    query += " ORDER BY rank ASC NULLS LAST LIMIT ? OFFSET ?";
    params.push(limit, offset);
    const { results } = await env22.DB.prepare(query).bind(...params).all();
    const teams = results.map((t) => ({
      ...t,
      highlights: t.highlights ? JSON.parse(t.highlights) : []
    }));
    return jsonResponse({ teams });
  } catch (e) {
    console.error("Get teams error:", e);
    return errorResponse("Failed to fetch teams", 500);
  }
}, "onRequestGet");
var onRequestGet25 = /* @__PURE__ */ __name2(async (context22) => {
  const { request, env: env22 } = context22;
  const url = new URL(request.url);
  try {
    const status = url.searchParams.get("status");
    const game = url.searchParams.get("game");
    const limit = parseInt(url.searchParams.get("limit") || "50");
    const offset = parseInt(url.searchParams.get("offset") || "0");
    let query = "SELECT * FROM tournaments WHERE 1=1";
    const params = [];
    if (status) {
      query += " AND status = ?";
      params.push(status);
    }
    if (game) {
      query += " AND game = ?";
      params.push(game);
    }
    query += " AND published = 1";
    query += " ORDER BY date DESC LIMIT ? OFFSET ?";
    params.push(limit, offset);
    const { results } = await env22.DB.prepare(query).bind(...params).all();
    const tournaments = results.map((t) => ({
      ...t,
      reference_urls: t.reference_urls ? JSON.parse(t.reference_urls) : [],
      highlights: t.highlights ? JSON.parse(t.highlights) : []
    }));
    return jsonResponse({ tournaments });
  } catch (e) {
    console.error("Get tournaments error:", e);
    return errorResponse("Failed to fetch tournaments", 500);
  }
}, "onRequestGet");
var routes = [
  {
    routePath: "/api/admin/tournaments/:id/progression-runs/:runId",
    mountPath: "/api/admin/tournaments/:id/progression-runs",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet]
  },
  {
    routePath: "/api/admin/matches/:matchId/results",
    mountPath: "/api/admin/matches/:matchId",
    method: "DELETE",
    middlewares: [],
    modules: [onRequestDelete]
  },
  {
    routePath: "/api/admin/matches/:matchId/results",
    mountPath: "/api/admin/matches/:matchId",
    method: "PUT",
    middlewares: [],
    modules: [onRequestPut]
  },
  {
    routePath: "/api/admin/tournaments/:id/advance",
    mountPath: "/api/admin/tournaments/:id",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost]
  },
  {
    routePath: "/api/admin/tournaments/:id/allocate",
    mountPath: "/api/admin/tournaments/:id",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet2]
  },
  {
    routePath: "/api/admin/tournaments/:id/allocate",
    mountPath: "/api/admin/tournaments/:id",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost2]
  },
  {
    routePath: "/api/admin/tournaments/:id/allocate",
    mountPath: "/api/admin/tournaments/:id",
    method: "PUT",
    middlewares: [],
    modules: [onRequestPut2]
  },
  {
    routePath: "/api/admin/tournaments/:id/groups",
    mountPath: "/api/admin/tournaments/:id",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet3]
  },
  {
    routePath: "/api/admin/tournaments/:id/groups",
    mountPath: "/api/admin/tournaments/:id",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost3]
  },
  {
    routePath: "/api/admin/tournaments/:id/match-results",
    mountPath: "/api/admin/tournaments/:id",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet4]
  },
  {
    routePath: "/api/admin/tournaments/:id/matches",
    mountPath: "/api/admin/tournaments/:id",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet5]
  },
  {
    routePath: "/api/admin/tournaments/:id/matches",
    mountPath: "/api/admin/tournaments/:id",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost4]
  },
  {
    routePath: "/api/admin/tournaments/:id/preview",
    mountPath: "/api/admin/tournaments/:id",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost5]
  },
  {
    routePath: "/api/admin/tournaments/:id/progression",
    mountPath: "/api/admin/tournaments/:id",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet6]
  },
  {
    routePath: "/api/admin/tournaments/:id/progression",
    mountPath: "/api/admin/tournaments/:id",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost6]
  },
  {
    routePath: "/api/admin/tournaments/:id/progression-runs",
    mountPath: "/api/admin/tournaments/:id",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet7]
  },
  {
    routePath: "/api/admin/tournaments/:id/recalculate-standings",
    mountPath: "/api/admin/tournaments/:id",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost7]
  },
  {
    routePath: "/api/admin/tournaments/:id/reseed",
    mountPath: "/api/admin/tournaments/:id",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet8]
  },
  {
    routePath: "/api/admin/tournaments/:id/seeds",
    mountPath: "/api/admin/tournaments/:id",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet9]
  },
  {
    routePath: "/api/admin/tournaments/:id/seeds",
    mountPath: "/api/admin/tournaments/:id",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost8]
  },
  {
    routePath: "/api/admin/tournaments/:id/stages",
    mountPath: "/api/admin/tournaments/:id",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet10]
  },
  {
    routePath: "/api/admin/tournaments/:id/stages",
    mountPath: "/api/admin/tournaments/:id",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost9]
  },
  {
    routePath: "/api/admin/tournaments/:id",
    mountPath: "/api/admin/tournaments",
    method: "DELETE",
    middlewares: [],
    modules: [onRequestDelete2]
  },
  {
    routePath: "/api/admin/tournaments/:id",
    mountPath: "/api/admin/tournaments",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet11]
  },
  {
    routePath: "/api/admin/tournaments/:id",
    mountPath: "/api/admin/tournaments",
    method: "PUT",
    middlewares: [],
    modules: [onRequestPut3]
  },
  {
    routePath: "/api/tournaments/:id/matches",
    mountPath: "/api/tournaments/:id",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet12]
  },
  {
    routePath: "/api/tournaments/:id/standings",
    mountPath: "/api/tournaments/:id",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet13]
  },
  {
    routePath: "/api/admin/audit-logs",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet14]
  },
  {
    routePath: "/api/admin/dashboard",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet15]
  },
  {
    routePath: "/api/admin/news",
    mountPath: "/api/admin",
    method: "DELETE",
    middlewares: [],
    modules: [onRequestDelete3]
  },
  {
    routePath: "/api/admin/news",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet16]
  },
  {
    routePath: "/api/admin/news",
    mountPath: "/api/admin",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost10]
  },
  {
    routePath: "/api/admin/players",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet17]
  },
  {
    routePath: "/api/admin/players",
    mountPath: "/api/admin",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost11]
  },
  {
    routePath: "/api/admin/teams",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet18]
  },
  {
    routePath: "/api/admin/teams",
    mountPath: "/api/admin",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost12]
  },
  {
    routePath: "/api/admin/tournaments",
    mountPath: "/api/admin",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost13]
  },
  {
    routePath: "/api/auth/login",
    mountPath: "/api/auth",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost14]
  },
  {
    routePath: "/api/auth/logout",
    mountPath: "/api/auth",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost15]
  },
  {
    routePath: "/api/auth/session",
    mountPath: "/api/auth",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet19]
  },
  {
    routePath: "/api/teams/:id",
    mountPath: "/api/teams",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet20]
  },
  {
    routePath: "/api/tournaments/:id",
    mountPath: "/api/tournaments",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet21]
  },
  {
    routePath: "/api/news",
    mountPath: "/api/news",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet22]
  },
  {
    routePath: "/api/players",
    mountPath: "/api/players",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet23]
  },
  {
    routePath: "/api/teams",
    mountPath: "/api/teams",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet24]
  },
  {
    routePath: "/api/tournaments",
    mountPath: "/api/tournaments",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet25]
  }
];
function lexer(str) {
  var tokens = [];
  var i = 0;
  while (i < str.length) {
    var char = str[i];
    if (char === "*" || char === "+" || char === "?") {
      tokens.push({ type: "MODIFIER", index: i, value: str[i++] });
      continue;
    }
    if (char === "\\") {
      tokens.push({ type: "ESCAPED_CHAR", index: i++, value: str[i++] });
      continue;
    }
    if (char === "{") {
      tokens.push({ type: "OPEN", index: i, value: str[i++] });
      continue;
    }
    if (char === "}") {
      tokens.push({ type: "CLOSE", index: i, value: str[i++] });
      continue;
    }
    if (char === ":") {
      var name = "";
      var j = i + 1;
      while (j < str.length) {
        var code = str.charCodeAt(j);
        if (
          // `0-9`
          code >= 48 && code <= 57 || // `A-Z`
          code >= 65 && code <= 90 || // `a-z`
          code >= 97 && code <= 122 || // `_`
          code === 95
        ) {
          name += str[j++];
          continue;
        }
        break;
      }
      if (!name)
        throw new TypeError("Missing parameter name at ".concat(i));
      tokens.push({ type: "NAME", index: i, value: name });
      i = j;
      continue;
    }
    if (char === "(") {
      var count32 = 1;
      var pattern = "";
      var j = i + 1;
      if (str[j] === "?") {
        throw new TypeError('Pattern cannot start with "?" at '.concat(j));
      }
      while (j < str.length) {
        if (str[j] === "\\") {
          pattern += str[j++] + str[j++];
          continue;
        }
        if (str[j] === ")") {
          count32--;
          if (count32 === 0) {
            j++;
            break;
          }
        } else if (str[j] === "(") {
          count32++;
          if (str[j + 1] !== "?") {
            throw new TypeError("Capturing groups are not allowed at ".concat(j));
          }
        }
        pattern += str[j++];
      }
      if (count32)
        throw new TypeError("Unbalanced pattern at ".concat(i));
      if (!pattern)
        throw new TypeError("Missing pattern at ".concat(i));
      tokens.push({ type: "PATTERN", index: i, value: pattern });
      i = j;
      continue;
    }
    tokens.push({ type: "CHAR", index: i, value: str[i++] });
  }
  tokens.push({ type: "END", index: i, value: "" });
  return tokens;
}
__name(lexer, "lexer");
__name2(lexer, "lexer");
function parse(str, options) {
  if (options === void 0) {
    options = {};
  }
  var tokens = lexer(str);
  var _a = options.prefixes, prefixes = _a === void 0 ? "./" : _a, _b = options.delimiter, delimiter = _b === void 0 ? "/#?" : _b;
  var result = [];
  var key = 0;
  var i = 0;
  var path = "";
  var tryConsume = /* @__PURE__ */ __name2(function(type) {
    if (i < tokens.length && tokens[i].type === type)
      return tokens[i++].value;
  }, "tryConsume");
  var mustConsume = /* @__PURE__ */ __name2(function(type) {
    var value2 = tryConsume(type);
    if (value2 !== void 0)
      return value2;
    var _a2 = tokens[i], nextType = _a2.type, index = _a2.index;
    throw new TypeError("Unexpected ".concat(nextType, " at ").concat(index, ", expected ").concat(type));
  }, "mustConsume");
  var consumeText = /* @__PURE__ */ __name2(function() {
    var result2 = "";
    var value2;
    while (value2 = tryConsume("CHAR") || tryConsume("ESCAPED_CHAR")) {
      result2 += value2;
    }
    return result2;
  }, "consumeText");
  var isSafe = /* @__PURE__ */ __name2(function(value2) {
    for (var _i = 0, delimiter_1 = delimiter; _i < delimiter_1.length; _i++) {
      var char2 = delimiter_1[_i];
      if (value2.indexOf(char2) > -1)
        return true;
    }
    return false;
  }, "isSafe");
  var safePattern = /* @__PURE__ */ __name2(function(prefix2) {
    var prev = result[result.length - 1];
    var prevText = prefix2 || (prev && typeof prev === "string" ? prev : "");
    if (prev && !prevText) {
      throw new TypeError('Must have text between two parameters, missing text after "'.concat(prev.name, '"'));
    }
    if (!prevText || isSafe(prevText))
      return "[^".concat(escapeString(delimiter), "]+?");
    return "(?:(?!".concat(escapeString(prevText), ")[^").concat(escapeString(delimiter), "])+?");
  }, "safePattern");
  while (i < tokens.length) {
    var char = tryConsume("CHAR");
    var name = tryConsume("NAME");
    var pattern = tryConsume("PATTERN");
    if (name || pattern) {
      var prefix = char || "";
      if (prefixes.indexOf(prefix) === -1) {
        path += prefix;
        prefix = "";
      }
      if (path) {
        result.push(path);
        path = "";
      }
      result.push({
        name: name || key++,
        prefix,
        suffix: "",
        pattern: pattern || safePattern(prefix),
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    var value = char || tryConsume("ESCAPED_CHAR");
    if (value) {
      path += value;
      continue;
    }
    if (path) {
      result.push(path);
      path = "";
    }
    var open = tryConsume("OPEN");
    if (open) {
      var prefix = consumeText();
      var name_1 = tryConsume("NAME") || "";
      var pattern_1 = tryConsume("PATTERN") || "";
      var suffix = consumeText();
      mustConsume("CLOSE");
      result.push({
        name: name_1 || (pattern_1 ? key++ : ""),
        pattern: name_1 && !pattern_1 ? safePattern(prefix) : pattern_1,
        prefix,
        suffix,
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    mustConsume("END");
  }
  return result;
}
__name(parse, "parse");
__name2(parse, "parse");
function match(str, options) {
  var keys = [];
  var re = pathToRegexp(str, keys, options);
  return regexpToFunction(re, keys, options);
}
__name(match, "match");
__name2(match, "match");
function regexpToFunction(re, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.decode, decode = _a === void 0 ? function(x) {
    return x;
  } : _a;
  return function(pathname) {
    var m = re.exec(pathname);
    if (!m)
      return false;
    var path = m[0], index = m.index;
    var params = /* @__PURE__ */ Object.create(null);
    var _loop_1 = /* @__PURE__ */ __name2(function(i2) {
      if (m[i2] === void 0)
        return "continue";
      var key = keys[i2 - 1];
      if (key.modifier === "*" || key.modifier === "+") {
        params[key.name] = m[i2].split(key.prefix + key.suffix).map(function(value) {
          return decode(value, key);
        });
      } else {
        params[key.name] = decode(m[i2], key);
      }
    }, "_loop_1");
    for (var i = 1; i < m.length; i++) {
      _loop_1(i);
    }
    return { path, index, params };
  };
}
__name(regexpToFunction, "regexpToFunction");
__name2(regexpToFunction, "regexpToFunction");
function escapeString(str) {
  return str.replace(/([.+*?=^!:${}()[\]|/\\])/g, "\\$1");
}
__name(escapeString, "escapeString");
__name2(escapeString, "escapeString");
function flags(options) {
  return options && options.sensitive ? "" : "i";
}
__name(flags, "flags");
__name2(flags, "flags");
function regexpToRegexp(path, keys) {
  if (!keys)
    return path;
  var groupsRegex = /\((?:\?<(.*?)>)?(?!\?)/g;
  var index = 0;
  var execResult = groupsRegex.exec(path.source);
  while (execResult) {
    keys.push({
      // Use parenthesized substring match if available, index otherwise
      name: execResult[1] || index++,
      prefix: "",
      suffix: "",
      modifier: "",
      pattern: ""
    });
    execResult = groupsRegex.exec(path.source);
  }
  return path;
}
__name(regexpToRegexp, "regexpToRegexp");
__name2(regexpToRegexp, "regexpToRegexp");
function arrayToRegexp(paths, keys, options) {
  var parts = paths.map(function(path) {
    return pathToRegexp(path, keys, options).source;
  });
  return new RegExp("(?:".concat(parts.join("|"), ")"), flags(options));
}
__name(arrayToRegexp, "arrayToRegexp");
__name2(arrayToRegexp, "arrayToRegexp");
function stringToRegexp(path, keys, options) {
  return tokensToRegexp(parse(path, options), keys, options);
}
__name(stringToRegexp, "stringToRegexp");
__name2(stringToRegexp, "stringToRegexp");
function tokensToRegexp(tokens, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.strict, strict = _a === void 0 ? false : _a, _b = options.start, start = _b === void 0 ? true : _b, _c = options.end, end = _c === void 0 ? true : _c, _d = options.encode, encode = _d === void 0 ? function(x) {
    return x;
  } : _d, _e = options.delimiter, delimiter = _e === void 0 ? "/#?" : _e, _f = options.endsWith, endsWith = _f === void 0 ? "" : _f;
  var endsWithRe = "[".concat(escapeString(endsWith), "]|$");
  var delimiterRe = "[".concat(escapeString(delimiter), "]");
  var route = start ? "^" : "";
  for (var _i = 0, tokens_1 = tokens; _i < tokens_1.length; _i++) {
    var token = tokens_1[_i];
    if (typeof token === "string") {
      route += escapeString(encode(token));
    } else {
      var prefix = escapeString(encode(token.prefix));
      var suffix = escapeString(encode(token.suffix));
      if (token.pattern) {
        if (keys)
          keys.push(token);
        if (prefix || suffix) {
          if (token.modifier === "+" || token.modifier === "*") {
            var mod = token.modifier === "*" ? "?" : "";
            route += "(?:".concat(prefix, "((?:").concat(token.pattern, ")(?:").concat(suffix).concat(prefix, "(?:").concat(token.pattern, "))*)").concat(suffix, ")").concat(mod);
          } else {
            route += "(?:".concat(prefix, "(").concat(token.pattern, ")").concat(suffix, ")").concat(token.modifier);
          }
        } else {
          if (token.modifier === "+" || token.modifier === "*") {
            throw new TypeError('Can not repeat "'.concat(token.name, '" without a prefix and suffix'));
          }
          route += "(".concat(token.pattern, ")").concat(token.modifier);
        }
      } else {
        route += "(?:".concat(prefix).concat(suffix, ")").concat(token.modifier);
      }
    }
  }
  if (end) {
    if (!strict)
      route += "".concat(delimiterRe, "?");
    route += !options.endsWith ? "$" : "(?=".concat(endsWithRe, ")");
  } else {
    var endToken = tokens[tokens.length - 1];
    var isEndDelimited = typeof endToken === "string" ? delimiterRe.indexOf(endToken[endToken.length - 1]) > -1 : endToken === void 0;
    if (!strict) {
      route += "(?:".concat(delimiterRe, "(?=").concat(endsWithRe, "))?");
    }
    if (!isEndDelimited) {
      route += "(?=".concat(delimiterRe, "|").concat(endsWithRe, ")");
    }
  }
  return new RegExp(route, flags(options));
}
__name(tokensToRegexp, "tokensToRegexp");
__name2(tokensToRegexp, "tokensToRegexp");
function pathToRegexp(path, keys, options) {
  if (path instanceof RegExp)
    return regexpToRegexp(path, keys);
  if (Array.isArray(path))
    return arrayToRegexp(path, keys, options);
  return stringToRegexp(path, keys, options);
}
__name(pathToRegexp, "pathToRegexp");
__name2(pathToRegexp, "pathToRegexp");
var escapeRegex = /[.+?^${}()|[\]\\]/g;
function getOriginalPathPrefix(requestPath, normalizedPrefix) {
  let end = 0;
  for (let index = 0; index < normalizedPrefix.length; index++) {
    end++;
    if (normalizedPrefix[index] === "/") {
      while (requestPath[end] === "/") {
        end++;
      }
    }
  }
  return requestPath.slice(0, end);
}
__name(getOriginalPathPrefix, "getOriginalPathPrefix");
__name2(getOriginalPathPrefix, "getOriginalPathPrefix");
function* executeRequest(request) {
  const requestPath = new URL(request.url).pathname;
  const normalizedRequestPath = requestPath.replace(/\/+/g, "/");
  for (const route of [...routes].reverse()) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath) || routeMatcher(normalizedRequestPath);
    const originalMountMatch = mountMatcher(requestPath);
    const mountMatchResult = originalMountMatch || mountMatcher(normalizedRequestPath);
    if (matchResult && mountMatchResult) {
      const path = originalMountMatch ? originalMountMatch.path : getOriginalPathPrefix(requestPath, mountMatchResult.path);
      for (const handler of route.middlewares.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path
        };
      }
    }
  }
  for (const route of routes) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: true
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath);
    const mountMatchResult = mountMatcher(requestPath);
    if (matchResult && mountMatchResult && route.modules.length) {
      for (const handler of route.modules.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path: matchResult.path
        };
      }
      break;
    }
  }
}
__name(executeRequest, "executeRequest");
__name2(executeRequest, "executeRequest");
var pages_template_worker_default = {
  async fetch(originalRequest, env22, workerContext) {
    let request = originalRequest;
    const handlerIterator = executeRequest(request);
    let data = {};
    let isFailOpen = false;
    const next = /* @__PURE__ */ __name2(async (input, init) => {
      if (input !== void 0) {
        let url = input;
        if (typeof input === "string") {
          url = new URL(input, request.url).toString();
        }
        request = new Request(url, init);
      }
      const result = handlerIterator.next();
      if (result.done === false) {
        const { handler, params, path } = result.value;
        const context22 = {
          request: new Request(request.clone()),
          functionPath: path,
          next,
          params,
          get data() {
            return data;
          },
          set data(value) {
            if (typeof value !== "object" || value === null) {
              throw new Error("context.data must be an object");
            }
            data = value;
          },
          env: env22,
          waitUntil: workerContext.waitUntil.bind(workerContext),
          passThroughOnException: /* @__PURE__ */ __name2(() => {
            isFailOpen = true;
          }, "passThroughOnException")
        };
        const response = await handler(context22);
        if (!(response instanceof Response)) {
          throw new Error("Your Pages function should return a Response");
        }
        return cloneResponse(response);
      } else if ("ASSETS") {
        const response = await env22["ASSETS"].fetch(request);
        return cloneResponse(response);
      } else {
        const response = await fetch(request);
        return cloneResponse(response);
      }
    }, "next");
    try {
      return await next();
    } catch (error32) {
      if (isFailOpen) {
        const response = await env22["ASSETS"].fetch(request);
        return cloneResponse(response);
      }
      throw error32;
    }
  }
};
var cloneResponse = /* @__PURE__ */ __name2((response) => (
  // https://fetch.spec.whatwg.org/#null-body-status
  new Response(
    [101, 204, 205, 304].includes(response.status) ? null : response.body,
    response
  )
), "cloneResponse");
var drainBody = /* @__PURE__ */ __name2(async (request, env22, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env22);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
__name2(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name2(async (request, env22, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env22);
  } catch (e) {
    const error32 = reduceError(e);
    const body = JSON.stringify(error32);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = pages_template_worker_default;
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
__name2(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env22, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env22, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
__name2(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env22, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env22, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");
__name2(__facade_invoke__, "__facade_invoke__");
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  static {
    __name(this, "___Facade_ScheduledController__");
  }
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name2(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name2(function(request, env22, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env22, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env22, ctx) {
      const dispatcher = /* @__PURE__ */ __name2(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env22, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env22, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
__name2(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name2((request, env22, ctx) => {
      this.env = env22;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name2((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
__name2(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;

// ../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody2 = /* @__PURE__ */ __name(async (request, env3, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env3);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default2 = drainBody2;

// ../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError2(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError2(e.cause)
  };
}
__name(reduceError2, "reduceError");
var jsonError2 = /* @__PURE__ */ __name(async (request, env3, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env3);
  } catch (e) {
    const error4 = reduceError2(e);
    const body = JSON.stringify(error4);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default2 = jsonError2;

// .wrangler/tmp/bundle-yRvUCA/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__2 = [
  middleware_ensure_req_body_drained_default2,
  middleware_miniflare3_json_error_default2
];
var middleware_insertion_facade_default2 = middleware_loader_entry_default;

// ../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__2 = [];
function __facade_register__2(...args) {
  __facade_middleware__2.push(...args.flat());
}
__name(__facade_register__2, "__facade_register__");
function __facade_invokeChain__2(request, env3, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__2(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env3, ctx, middlewareCtx);
}
__name(__facade_invokeChain__2, "__facade_invokeChain__");
function __facade_invoke__2(request, env3, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__2(request, env3, ctx, dispatch, [
    ...__facade_middleware__2,
    finalMiddleware
  ]);
}
__name(__facade_invoke__2, "__facade_invoke__");

// .wrangler/tmp/bundle-yRvUCA/middleware-loader.entry.ts
var __Facade_ScheduledController__2 = class ___Facade_ScheduledController__2 {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__2)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler2(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__2 === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__2.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__2) {
    __facade_register__2(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env3, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env3, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env3, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__2(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env3, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__2(request, env3, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler2, "wrapExportedHandler");
function wrapWorkerEntrypoint2(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__2 === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__2.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__2) {
    __facade_register__2(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env3, ctx) => {
      this.env = env3;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__2(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__2(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint2, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY2;
if (typeof middleware_insertion_facade_default2 === "object") {
  WRAPPED_ENTRY2 = wrapExportedHandler2(middleware_insertion_facade_default2);
} else if (typeof middleware_insertion_facade_default2 === "function") {
  WRAPPED_ENTRY2 = wrapWorkerEntrypoint2(middleware_insertion_facade_default2);
}
var middleware_loader_entry_default2 = WRAPPED_ENTRY2;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__2 as __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default2 as default
};
//# sourceMappingURL=functionsWorker-0.4761228346754971.js.map
