// Verifies the dev TEST PANEL's live-tuning mechanism: mutating TUNING changes
// the numbers combat actually uses. The panel UI writes into TUNING; here we
// write into TUNING directly (same effect) and confirm buildUnits / makeUnit
// pick up the new per-type range, speed, cooldown and HP/ATK roll ranges.

const fs = require("fs"), vm = require("vm"), path = require("path");
const js = fs.readFileSync(path.join(__dirname,"index.html"),"utf8").match(/<script>([\s\S]*?)<\/script>/)[1];

const noop = () => {};
function el(){ const e={ style:{}, dataset:{}, children:[],
  classList:{add:noop,remove:noop,contains:()=>false,toggle:noop},
  addEventListener:noop, appendChild:noop, querySelector:()=>null, querySelectorAll:()=>[],
  getContext:()=>null, get innerHTML(){return "";}, set innerHTML(v){}, set textContent(v){}, get textContent(){return "";} };
  return e; }
const sb = { Math, console, Date:{now:()=>0}, performance:{now:()=>0},
  document:{getElementById:()=>el(), createElement:()=>el(), querySelector:()=>null, querySelectorAll:()=>[]},
  requestAnimationFrame:noop, cancelAnimationFrame:noop, localStorage:{getItem:()=>null,setItem:noop},
  window:null };
sb.window = sb;
vm.createContext(sb);
vm.runInContext(js.replace("})();","window.__t={TUNING,DEFAULT_TUNING,buildUnits,makeUnit,TYPES};})();"), sb, {filename:"g.js"});
const T = sb.window.__t;

let fails = 0;
function check(name, cond, info){ if(cond) console.log("  ok  : "+name); else { fails++; console.log("  FAIL: "+name+(info!==undefined?"  ("+info+")":"")); } }

console.log("=== dev test-panel live tuning ===");

// buildUnits reads range/speed/cooldown from TUNING.perType
{
  const mk = (type) => T.buildUnits({ squad:[{type, hp:20, atk:8, tier:"common"}] })[0];
  const before = mk("Ranged");
  T.TUNING.perType.Ranged.range = 999;
  T.TUNING.perType.Ranged.speed = 7;
  const after = mk("Ranged");
  check("range change flows into buildUnits", after.range === 999, `${before.range} -> ${after.range}`);
  check("speed change flows into buildUnits", after.speed === 7, `${before.speed} -> ${after.speed}`);
  // restore
  Object.assign(T.TUNING.perType.Ranged, T.DEFAULT_TUNING.perType.Ranged);
  check("restore brings range back", mk("Ranged").range === T.DEFAULT_TUNING.perType.Ranged.range);
}

// makeUnit uses the FIXED per-type hp/atk (edit it, every rolled unit matches exactly)
{
  T.TUNING.perType.Ranged.hp = 500;
  T.TUNING.perType.Ranged.atk = 3;
  let sawRanged = 0, hpOk = true, atkOk = true;
  for (let i=0;i<600 && sawRanged<12;i++){
    const u = T.makeUnit();
    if (u.type !== "Ranged") continue;
    sawRanged++;
    if (u.hp !== 500) hpOk=false; if (u.atk !== 3) atkOk=false;
  }
  check("makeUnit HP is the fixed per-type value (Ranged = 500)", hpOk, "saw "+sawRanged+" ranged");
  check("makeUnit ATK is the fixed per-type value (Ranged = 3)", atkOk);
  Object.assign(T.TUNING.perType.Ranged, T.DEFAULT_TUNING.perType.Ranged);
}

// global knobs are live-readable objects (panel writes here)
{
  check("global.startGold exists & numeric", typeof T.TUNING.global.startGold === "number");
  check("global has the 5 knobs", ["startGold","deployEvery","speedPxps","fightCap","chaos"].every(k => k in T.TUNING.global));
}

console.log("\n=== RESULT ===");
if (fails === 0) { console.log("ALL TUNING CHECKS PASSED"); process.exit(0); }
else { console.log(`${fails} TUNING CHECK(S) FAILED`); process.exit(1); }
