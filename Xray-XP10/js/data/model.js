/* XP10 setup — data: handling model, setup fields (SECTIONS), bounds and manual tips.
   Loaded before js/app.js (classic script: top-level consts are shared with the other scripts). */
/* =====================================================================
   EFFECT MODEL
   Metrics: E turn-in steering, M mid-corner steering, X on-power exit steering,
            T rear traction, S stability, R responsiveness.
   fx = change in each metric per `per` units (num), per doubling (oil),
        per step (ordinal options) or per option (non-ordinal options).
   src:'manual' + ref = effect direction taken from the XRAY X10'26 & XP10 manual (page = printed page no.).
   src:'general'      = the manual gives no handling note; general pan-car tuning rule.
   No fx              = recorded only (no handling effect modelled).
   ===================================================================== */
const METRICS=[
  {k:'E',l:'Turn-in'},
  {k:'M',l:'Mid-corner'},
  {k:'X',l:'Exit steering'},
  {k:'T',l:'Rear traction'},
  {k:'S',l:'Stability'},
  {k:'R',l:'Response'}
];
const ML=Object.fromEntries(METRICS.map(m=>[m.k,m.l]));
const REC='Recorded only — no handling effect modelled.';

const SECTIONS=[
 {id:'event',title:'Event & conditions',wide:true,zone:null,fields:[
  {id:'date',l:'Date',t:'date'},
  {id:'driver',l:'Driver',t:'text'},
  {id:'track',l:'Track',t:'text'},
  {id:'event',l:'Event',t:'text'},
  {id:'condition',l:'Surface',t:'opt',opts:[{v:'carpet',l:'Carpet'},{v:'asphalt',l:'Asphalt'}],info:'Track surface. Recorded for reference.'},
  {id:'layout',l:'Track layout',t:'opt',opts:[{v:'technical',l:'Technical'},{v:'mixed',l:'Mixed'},{v:'fast',l:'Fast'}],info:'Track layout. Recorded for reference.'},
  {id:'traction',l:'Traction',t:'opt',opts:[{v:'low',l:'Low'},{v:'medium',l:'Mid'},{v:'high',l:'High'}],
   info:'Track grip level. Used for the manual tips in the side panel (front brace, chassis flex, kingpin oil, side damping oil).'},
  {id:'ttemp',l:'Track temp',t:'num',unit:'°C',step:1},
  {id:'bestlap',l:'Best lap',t:'text'},
  {id:'laps',l:'Laps',t:'num',step:1,info:'Best run: number of laps (with the time next to it).'},
  {id:'rtime',l:'Time',t:'text',info:'Best run: total time, e.g. 5:04.3.'},
  {id:'qual',l:'Qualifying pos.',t:'text'},
  {id:'final',l:'Final pos.',t:'text'}
 ]},
 {id:'front',title:'Front suspension',zone:'front',fields:[
  {id:'f_spring',l:'Front springs',t:'opt',ord:true,other:true,cls:'full',src:'manual',ref:10,opts:[
   {v:'gold',l:'Gold',s:'C=1.5-1.7',sheet:'1.5-1.7'},{v:'silver',l:'Silver',s:'C=1.8-2.0 · X10',sheet:'1.8-2.0'},{v:'black',l:'Black',s:'C=2.1-2.3 · kit',sheet:'2.1-2.3'},{v:'other',l:'Other',x:true}],
   fx:{R:.7,E:.4,M:-.6,S:.1},info:'Front coil springs on 4 mm pins. Kit XP10: black C=2.1-2.3 (#372188).',
   more:'Harder front springs: more responsive, more initial steering — for high-traction, flat tracks.',
   less:'Softer front springs: easier over bumps, more mid-corner steering (more roll).'},
  {id:'kp_oil',l:'Kingpin oil',t:'oil',unit:'cst',src:'manual',ref:10,fx:{R:-.7,S:.7,M:-.4,E:-.3},
   info:'Front damping: oil inside the kingpins. Kit: 10K cSt. Manual: 7K–10K for low traction & bumpy tracks, 15K–30K for high traction & smooth tracks. Re-fill once per race day or every 5 runs.',
   more:'Thicker kingpin oil: less responsive but easier to drive, more stable, less cornering speed — for high traction.',
   less:'Thinner kingpin oil: more responsive, more cornering speed, harder to drive — for low traction.'},
  {id:'caster',l:'Caster',t:'num',unit:'°',step:.5,per:1,src:'manual',ref:7,fx:{X:.7,M:.3,E:.2,S:-.1},
   info:'Set with the shims under the front ball: 2.0 mm front shim − 0 mm rear shim = 2.0 mm difference = 3° caster.',
   more:'More caster: more front traction, especially on-power — more likely to traction roll.',
   less:'Less caster: less front traction, especially on-power — less likely to traction roll.'},
  {id:'caster_shim',l:'Caster shims',t:'num',unit:'mm',step:.1,info:'Shim difference front − rear under the front ball (2.0 mm = 3°). Record the resulting angle in Caster — that is where the effect is counted.'},
  {id:'camber',l:'Camber',t:'opt',ord:true,other:true,src:'manual',ref:9,opts:[{v:'0.5',l:'0.5°',s:'4 dots',sheet:'0.5'},{v:'1',l:'1°',s:'3 dots · kit',sheet:'1.0'},{v:'1.5',l:'1.5°',s:'1 dot',sheet:'1.5'},{v:'other',l:'Other',x:true}],
   fx:{M:.8,E:.5,S:-.4,R:.2},info:'Camber is set by the angled kingpin axles (dots on the kingpin). Kit: 1° (3 dots, #372261). The dot faces outside.',
   more:'More camber: more steering, but the car is more difficult to drive.',
   less:'Less camber: less steering, easier to drive, helps prevent traction rolling.'},
  {id:'f_droop',l:'Front droop',t:'num',unit:'mm',step:.1,per:1,src:'manual',ref:10,fx:{R:-.6,M:.7,S:-.3},
   info:'Set by the front spring preload: shims between the steering block and the spring.',
   more:'More droop: less initial response, more front traction mid-corner, less precise (more roll) — for low/medium traction and asphalt.',
   less:'Less droop: less roll, quicker change of direction — for high traction, e.g. when traction rolling.'},
  {id:'kp_up',l:'Shims above steering block',t:'num',unit:'mm',step:.1,info:'Kingpin shims above the steering block (manual initial 0.3 mm). Changes droop and front axle height. '+REC},
  {id:'kp_down',l:'Shims below steering block',t:'num',unit:'mm',step:.1,info:'Kingpin shims below the steering block (manual initial 2.0 mm). Raising the steering block raises the front axle and reduces bump steer. '+REC},
  {id:'f_rh',l:'Front ride height',t:'num',unit:'mm',step:.1,per:1,src:'manual',ref:10,fx:{S:.4,R:-.4,E:-.1},
   info:'Manual: use the lowest possible ride height unless the track is very bumpy.',
   more:'Higher front: more stable and better over bumps, less responsive.',
   less:'Lower front: more responsive — best on smooth tracks.'},
  {id:'rh_washer',l:'Ride height washer',t:'num',unit:'mm',step:.1,info:'Long ride height shims under the arms (silver / black / gold, carbon 2.5 mm). '+REC},
  {id:'rh_shims',l:'Ride height shims',t:'num',unit:'mm',step:.1,info:REC},
  {id:'bump_shim',l:'Bump steer shim',t:'num',unit:'mm',step:.5,per:1,src:'manual',ref:8,fx:{M:-.6,S:.4},
   info:'Shim under the steering link ball. Kit: 2 mm.',
   more:'Thicker bump steer shim: less in-corner steering, easier to drive.',
   less:'Thinner bump steer shim: more in-corner steering.'},
  {id:'f_brace',l:'Front brace',t:'opt',ord:true,src:'manual',ref:8,opts:[{v:'soft',l:'Soft',s:'no brace'},{v:'medium',l:'Medium',s:'1× brace · kit'},{v:'stiff',l:'Stiff',s:'2× brace'}],
   fx:{R:.7,M:-.4,S:-.1},info:'Front suspension flex: braces on the carbon arm. The second brace is not included.',
   more:'Stiffer front: maximum responsiveness but less mechanical traction — for high traction.',
   less:'Softer front: less initial response, more mechanical traction — for low traction and asphalt.'},
  {id:'w_axle',l:'Front wheel axle',t:'opt',src:'manual',ref:8,opts:[{v:'kit',l:'Kit',d:'Kit front wheel axle.'},
   {v:'trail',l:'1 mm less trail',fx:{M:-.4,R:.3},d:'1 mm less trail (#375222): frees up the car, less front traction, more cornering speed — good for spec classes on high-traction carpet.'}]},
  {id:'st_block',l:'Steering block',t:'opt',opts:[{v:'alu',l:'Alu',s:'kit'},{v:'composite',l:'Composite'}],info:REC},
  {id:'ack_pos',l:'Ackermann position',t:'opt',src:'manual',ref:8,opts:[
   {v:'inside',l:'Inside',s:'kit',d:'Inside hole (kit initial setting): more Ackermann, less aggressive and easier to drive, less front traction.'},
   {v:'outside',l:'Outside',fx:{E:.5,M:.4,R:.3,S:-.2},d:'Outside hole: less Ackermann, more aggressive, more front traction.'}],
   info:'Steering link mounting hole on the steering block.'},
  {id:'ack_shim',l:'Ackermann shims',t:'num',unit:'mm',step:.5,info:'Shims for the Ackermann setting (manual p.25). '+REC},
  {id:'ack_shim2',l:'Ackermann link shims',t:'num',unit:'mm',step:.5,info:REC},
  {id:'servo_saver',l:'Servo saver',t:'opt',cls:'full',src:'manual',ref:25,opts:[
   {v:'kit',l:'Kit',d:'Composite servo saver (kit).'},
   {v:'adj_in',l:'Alu adj. inner',fx:{R:.4},d:'HUDY alu adjustable servo saver: more rigid, better steering response. Inner Ackermann position.'},
   {v:'adj_mid',l:'Alu adj. center',fx:{R:.4},d:'HUDY alu adjustable servo saver: more rigid, better steering response. Center Ackermann position.'},
   {v:'adj_out',l:'Alu adj. outer',fx:{R:.4},d:'HUDY alu adjustable servo saver: more rigid, better steering response. Outer Ackermann position.'},
   {v:'fixed',l:'Alu fixed',fx:{R:.5},d:'HUDY alu fixed servo saver (#293350): no flex, most direct steering response.'}],
   info:'The alu servo saver eccentric inserts give 3 Ackermann positions; the manual gives no direction for them.'},
  {id:'linkage',l:'Linkage position',t:'opt',opts:[{v:'1',l:'1'},{v:'2',l:'2'}],info:'Steering linkage position on the servo saver. '+REC},
  {id:'f_width',l:'Front width',t:'num',unit:'mm',step:.5,per:1,src:'manual',ref:31,fx:{S:.25,E:-.2,M:-.2,R:-.2},
   info:'Front track-width: shims behind the front wheel bearing.',
   more:'Wider front: easier to drive, less steering, less responsive.',
   less:'Narrower front: more steering, more responsive, more difficult to drive.'},
  {id:'toe',l:'Toe-out',t:'num',unit:'°',step:.25,per:1,src:'general',fx:{E:.8,S:-.8,R:.5},
   more:'More toe-out: sharper turn-in, less straight-line stability.',
   less:'Less toe-out: calmer turn-in, more stable.'},
  {id:'wheelbase',l:'Wheelbase',t:'opt',ord:true,src:'manual',ref:7,opts:[{v:'long',l:'Long',s:'front position'},{v:'std',l:'Standard',s:'kit'},{v:'short',l:'Short',s:'rear position'}],
   fx:{E:.4,M:.5,S:-.6},info:'Front arm mounting position.',
   more:'Shorter wheelbase: the car rotates better in corners — for tight, technical tracks and hairpins.',
   less:'Longer wheelbase: more stable and easier to drive — for bigger tracks with long sweepers.'},
  {id:'steer_lock',l:'Steering lock',t:'num',unit:'°',step:1,info:REC},
  {id:'offset_shim',l:'Offset shim',t:'num',unit:'mm',step:.5,info:REC}
 ]},
 {id:'chassis',title:'Chassis & layout',zone:'chassis',fields:[
  {id:'chassis',l:'Chassis',t:'opt',other:true,opts:[{v:'carbon',l:'Carbon',s:'kit'},{v:'other',l:'Other',x:true}],info:'1-piece carbon chassis 2.5 mm (kit). '+REC},
  {id:'flex',l:'Chassis flex (side brace points)',t:'multi',cls:'full',src:'manual',ref:24,opts:[
   {v:'front',l:'Front'},{v:'midfront',l:'Middle-front'},{v:'middle',l:'Middle'},{v:'rear',l:'Rear'},{v:'0',l:'No braces',x:true}],
   fx:{R:.3,S:.3,T:-.25,M:-.25},
   info:'Carbon side braces: select the points where they are screwed down. Manual: soft = no braces (low/medium traction, asphalt) · medium = middle + rear (most conditions) · medium stiff = + middle-front (higher traction) · stiff = + front (high-traction carpet).',
   more:'More brace points: stiffer chassis — more stable, less roll, less overall traction.',
   less:'Fewer brace points: softer chassis — more mechanical traction.'},
  {id:'battery_type',l:'Battery type',t:'opt',opts:[{v:'shorty',l:'Shorty'},{v:'mid',l:'Mid size'}],info:'Sets the battery backstop position (manual p.30). '+REC},
  {id:'servo_size',l:'Servo size',t:'opt',opts:[{v:'standard',l:'Standard'},{v:'mid',l:'Mid size'},{v:'micro',l:'Micro'}],info:REC},
  {id:'servo_mount',l:'Servo mount',t:'opt',opts:[{v:'fixed',l:'Fixed'},{v:'floating',l:'Floating'}],info:REC},
  {id:'servo_post',l:'Servo posts',t:'opt',opts:[{v:'1',l:'1'},{v:'2',l:'2'}],info:'Servo post holes. '+REC}
 ]},
 {id:'center',title:'Center shock & bump spring',zone:'center',fields:[
  {id:'c_type',l:'Center damper',t:'opt',opts:[{v:'shock',l:'Center shock',s:'kit'},{v:'tube',l:'Center tube'}],info:REC},
  {id:'c_oil',l:'Shock oil',t:'oil',unit:'cst',src:'general',fx:{E:.4,S:.4,T:-.3,R:.2},
   more:'Thicker center shock oil: more turn-in, more stable in transitions, slightly less rear grip.',
   less:'Thinner center shock oil: more rear traction, smoother, less turn-in.'},
  {id:'c_rebound',l:'Shock rebound',t:'num',unit:'%',step:5,per:10,src:'general',fx:{T:.3,S:.2,R:-.2},
   more:'More rebound: the pod is pushed down more — more on-power traction and stability.',
   less:'Less rebound: freer pod movement — more responsive.'},
  {id:'tube_oil',l:'Tube oil',t:'oil',unit:'cst',src:'general',fx:{S:.4,R:-.3},
   more:'Thicker center tube oil: more damping, more stable.',less:'Thinner center tube oil: freer, more responsive.'},
  {id:'shock_fr_shim',l:'Shock shim front',t:'num',unit:'mm',step:.5,per:1,src:'manual',ref:25,fx:{X:-.5,S:.3},
   info:'Shim under the front shock ball stud: with the rear shim it sets the shock angle.',
   more:'More front shim (less shock angle): more linear damping, more stability, less on-power steering.',
   less:'Less front shim (more shock angle): more progressive damping, more on-power steering.'},
  {id:'shock_re_shim',l:'Shock shim rear',t:'num',unit:'mm',step:.5,per:1,src:'manual',ref:25,fx:{X:.5,S:-.3},
   info:'Shim under the rear shock ball stud.',
   more:'More rear shim (more shock angle): more progressive damping, more on-power steering — frees up the rear on high traction.',
   less:'Less rear shim (less shock angle): more linear damping, more stability — for low/medium traction.'},
  {id:'b_type',l:'Bump spring type',t:'opt',src:'manual',ref:16,opts:[
   {v:'conical',l:'Conical-progressive',s:'kit',d:'Conical-progressive rear bump spring: more aggressive handling — usually the fastest, most responsive setup.'},
   {v:'straight',l:'Straight-linear',fx:{S:.4,R:-.3,X:-.2},d:'Straight-linear rear bump spring: more neutral handling, easier to drive.'}]},
  {id:'b_rate',l:'Bump spring',t:'text',info:'Spring rate C, e.g. 1.7-1.8. Conical: silver C=1.5-1.6 (X10), gold C=1.7-1.8 (XP10 kit). Straight: 0.5 / 0.6 / 0.9 / 1.2 / 1.5 / 1.8. Manual p.16: stiffer = more reactive, more on-power steering; softer = less reactive. Tightening it raises the rear ride height and reduces droop.'}
 ]},
 {id:'side',title:'Side damping & springs',zone:'side',fields:[
  {id:'s_oil',l:'Side tube oil',t:'oil',unit:'cst',src:'general',fx:{S:.5,R:-.2,T:-.2,M:-.2},
   info:'Oil on the composite side tubes. Kit: 10K cSt. Manual p.18: harder oils for high traction, softer for low traction or asphalt. Re-oil once per race day. This value is for the kit side tubes (friction dampers). Oil-filled side shocks (e.g. XRAY X12) use shock oil in the hundreds of cSt: the two values do not compare.',
   more:'Thicker side oil: slower pod roll — more stable, less rear grip.',less:'Thinner side oil: faster roll — more rear grip and responsiveness.'},
  {id:'s_spring',l:'Side springs',t:'opt',ord:true,other:true,cls:'full',src:'general',opts:[
   {v:'0.5',l:'0.5',s:'black',sheet:'0.5'},{v:'0.6',l:'0.6',s:'silver · X10',sheet:'0.6'},{v:'0.9',l:'0.9',s:'gold',sheet:'0.9'},
   {v:'1.2',l:'1.2',s:'black · kit',sheet:'1.2'},{v:'1.5',l:'1.5',s:'silver',sheet:'1.5'},{v:'1.8',l:'1.8',s:'gold',sheet:'1.8'},{v:'other',l:'Other',x:true}],
   fx:{R:.3,T:-.3,S:.2,E:.2},info:'Side spring rate C. Kit XP10: C=1.2 black (#373586).',
   more:'Stiffer side springs: less roll — more responsive, less rear grip.',less:'Softer side springs: more roll — more rear grip.'},
  {id:'preload',l:'Side spring preload',t:'opt',ord:true,src:'general',opts:[{v:'little',l:'Little'},{v:'medium',l:'Medium'},{v:'big',l:'Big'}],fx:{R:.2,T:-.1,S:.1},
   more:'More preload: firmer side support, quicker reactions.',less:'Less preload: softer side support, more rear grip.'}
 ]},
 {id:'rear',title:'Rear pod',zone:'rear',fields:[
  {id:'pod_angle',l:'Pod angle',t:'num',unit:'mm',step:.1,per:1,src:'manual',ref:12,fx:{X:-.6,T:.6},
   info:'Gap between chassis plate and rear pod, set with the set screw at the rear. 3.5 mm = pod flat (kit).',
   more:'Bigger gap (pro-squat): less on-power steering, more rear traction.',
   less:'Smaller gap (anti-squat): more on-power steering, less rear traction.'},
  {id:'rc_under',l:'Roll-center shim (under)',t:'num',unit:'mm',step:.5,per:1,src:'manual',ref:14,fx:{E:.4,M:.4,X:.3,T:-.3},
   info:'Shims under the alu chassis pivot holder. Kit: 1 mm = standard roll center. Make the opposite change above the rear pivot holder to keep the pod in place.',
   more:'More shims under the pivot holder (higher roll center): more rotation on- and off-power.',
   less:'No shim (lower roll center): more traction and more chassis roll.'},
  {id:'rc_over',l:'Roll-center shim (over)',t:'num',unit:'mm',step:.5,info:'Shims above the rear pivot holder: the opposite of the shims under it, to keep the pod position. '+REC},
  {id:'pivot_pos',l:'Pivot mounting',t:'opt',ord:true,src:'manual',ref:14,opts:[{v:'forward',l:'Forward',s:'4 mm shims'},{v:'middle',l:'Middle',s:'2 mm · kit'},{v:'rearward',l:'Rearward',s:'no shim'}],
   fx:{E:.5,M:.4,T:-.4,S:-.3},info:'Pivot position in the chassis holes, with matching ball stud shims.',
   more:'Rearward: shorter pod geometry, most initial steering and rotation — for high-traction carpet.',
   less:'Forward: most forgiving handling, keeps rear traction when driving aggressively.'},
  {id:'link_fr_shim',l:'Side link shims front',t:'num',unit:'mm',step:.5,per:1,src:'manual',ref:15,fx:{M:-.5,S:.4},
   info:'Shims under the side links’ front pivot. Kit: 2 mm front, 0 rear = straight links.',
   more:'More front shims: less in-corner steering, easier to drive.',
   less:'Fewer front shims (front pivot raised): more in-corner steering, harder to drive (inner rear wheel lifts more).'},
  {id:'link_re_shim',l:'Side link shims rear',t:'num',unit:'mm',step:.5,per:1,src:'manual',ref:15,fx:{M:-.5,S:.3},
   info:'Shims under the side links’ rear pivot. Manual: raising the rear pivot is typically not used.',
   more:'More rear shims: less in-corner steering.',less:'Fewer rear shims: more in-corner steering.'},
  {id:'pod_link',l:'Pod link position',t:'opt',ord:true,src:'manual',ref:15,opts:[{v:'outer',l:'Outer',s:'kit'},{v:'middle',l:'Middle'},{v:'inner',l:'Inner',s:'do not use'}],
   fx:{M:.5,S:-.4},info:'Side link position on the pod. The manual says not to use the inner position.',
   more:'More angled side links (middle): more in-corner steering.',
   less:'Less angled side links (outer): easier to drive.'},
  {id:'ecc_bush',l:'Rear ride height bushing',t:'opt',ord:true,cls:'full',opts:[
   {v:'h2.5',l:'▲2.5'},{v:'h2.0',l:'▲2.0'},{v:'h1.5',l:'▲1.5'},{v:'h1.0',l:'▲1.0'},{v:'h0.5',l:'▲0.5'},{v:'0',l:'0'},
   {v:'l0.5',l:'▼0.5'},{v:'l1.0',l:'▼1.0'},{v:'l1.5',l:'▼1.5'},{v:'l2.0',l:'▼2.0'},{v:'l2.5',l:'▼2.5'}],
   info:'Rear axle eccentric bushings (▲ higher, ▼ lower): set the rear ride height. Same bushing on both sides (manual p.20). Record the resulting ride height and droop — that is where the effect is counted.'},
  {id:'r_rh',l:'Rear ride height',t:'num',unit:'mm',step:.1,per:1,src:'general',fx:{T:.4,E:.2,R:-.4,S:-.2},
   more:'Higher rear: more weight transfer — more rear grip and turn-in, less responsive.',less:'Lower rear: more responsive, less weight transfer.'},
  {id:'droop',l:'Rear droop',t:'num',unit:'mm',step:.1,per:1,src:'general',fx:{T:.5,M:.3,R:-.4},
   info:'Rear ride height and droop are linked: set with the eccentric bushing and the bump spring preload (manual p.16).',
   more:'More droop: more weight transfer — more grip on bumpy / low-grip tracks, slower response.',less:'Less droop: more direct and responsive.'},
  {id:'diff_type',l:'Differential',t:'opt',opts:[{v:'ball',l:'Ball diff',s:'kit'},{v:'gear',l:'Gear diff'},{v:'solid',l:'Solid axle'}],info:'The gear diff needs the optional XP10 rear wheel hub. '+REC},
  {id:'diff',l:'Diff setting',t:'opt',ord:true,cls:'full',src:'general',opts:[{v:'1',l:'Loose'},{v:'2',l:'▸'},{v:'3',l:'Medium'},{v:'4',l:'▸'},{v:'5',l:'Tight'}],
   fx:{T:.4,S:.4,X:-.5,E:-.2},info:'Manual p.20: tighten the nut gently so the diff does not slip under power — never over-tighten.',
   more:'Tighter diff: more on-power drive and stability, less steering on exit.',less:'Looser diff: more steering (especially on exit), less drive on power.'},
  {id:'diff_oil',l:'Gear diff oil',t:'oil',unit:'cst',src:'general',fx:{T:.3,X:-.3},
   more:'Thicker gear diff oil: more on-power drive, less exit steering.',less:'Thinner gear diff oil: more exit steering.'},
  {id:'r_axle',l:'Rear axle',t:'opt',src:'general',opts:[{v:'graphite',l:'Graphite',d:'Graphite rear axle: lighter.'},
   {v:'steel',l:'Steel',s:'kit',fx:{T:.3,S:.3,R:-.3},d:'Steel rear axle (HUDY spring steel, kit): more mass low at the rear — more traction and stability.'}]},
  {id:'r_width',l:'Rear width',t:'num',unit:'mm',step:.5,per:1,src:'general',fx:{S:.2,T:.1,M:-.1},
   info:'Rear track-width: same shims on both sides; the hole in the pod lower plate stays centred (manual p.20).',
   more:'Wider rear: more stable.',less:'Narrower rear: more rotation.'},
  {id:'motor_shim',l:'Shim (rear)',t:'num',unit:'mm',step:.5,info:REC}
 ]},
 {id:'tires',title:'Tyres',zone:'tiresF',wide:true,fields:[
  {sub:'Front'},
  {id:'f_tire',l:'Front tyre',t:'text',zone:'tiresF'},
  {id:'f_dia',l:'Front diameter',t:'num',unit:'mm',step:.1,per:1,src:'general',fx:{E:.3,M:.3},zone:'tiresF',
   more:'Larger front tyres: more front grip and steering, raises the front.',less:'Smaller front tyres: less front grip, lowers the front.'},
  {id:'f_add',l:'Front additive',t:'text',zone:'tiresF'},
  {id:'f_time',l:'Front additive time',t:'num',unit:'min',step:1,per:1,src:'general',fx:{E:.3,M:.4},zone:'tiresF',
   more:'More front additive time: more front grip — more steering.',less:'Less front additive time: less front grip — less steering.'},
  {id:'f_area',l:'Front additive area',t:'bands',src:'general',fx:{E:.8,M:1},zone:'tiresF',info:'Click stripes to mark where additive is applied.',
   more:'More front additive coverage: more steering.',less:'Less front additive coverage: less steering.'},
  {id:'f_wipe',l:'Front wipe-off time',t:'text',zone:'tiresF'},
  {sub:'Rear'},
  {id:'r_tire',l:'Rear tyre',t:'text',zone:'tiresR'},
  {id:'r_dia',l:'Rear diameter',t:'num',unit:'mm',step:.1,per:1,src:'general',fx:{T:.3},zone:'tiresR',info:'Also sets rollout.',
   more:'Larger rear tyres: more rear grip and longer rollout (more top speed).',less:'Smaller rear tyres: shorter rollout (more punch), lower rear.'},
  {id:'r_add',l:'Rear additive',t:'text',zone:'tiresR'},
  {id:'r_time',l:'Rear additive time',t:'num',unit:'min',step:1,per:1,src:'general',fx:{T:.5},zone:'tiresR',
   more:'More rear additive time: more rear traction.',less:'Less rear additive time: less rear traction — more steering.'},
  {id:'r_area',l:'Rear additive area',t:'bands',src:'general',fx:{T:1.5},zone:'tiresR',info:'Click stripes to mark where additive is applied.',
   more:'More rear additive coverage: more rear traction.',less:'Less rear additive coverage: less rear traction.'},
  {id:'r_wipe',l:'Rear wipe-off time',t:'text',zone:'tiresR'},
  {sub:'Both'},
  {id:'glue',l:'Side wall glue',t:'num',unit:'mm',step:.5,info:'Side wall glue: diameter of the glued band.'}
 ]},
 {id:'power',title:'Power & gearing',zone:'power',wide:true,fields:[
  {id:'motor',l:'Motor',t:'text'},
  {id:'pinion',l:'Pinion',t:'num',unit:'T',step:1,info:'64 pitch: 18T to 60T (manual p.30).'},
  {id:'spur',l:'Spur',t:'num',unit:'T',step:1,info:'Ball diff 64 pitch spurs: 72T to 96T, 92T included (manual p.19).'},
  {id:'fdr',l:'Final ratio',t:'calc'},
  {id:'rollout',l:'Rollout',t:'calc'},
  {id:'esc',l:'ESC',t:'text'},
  {id:'timing',l:'Motor timing',t:'num',unit:'°',step:1,min:0},
  {id:'esc_boost',l:'ESC boost',t:'num',unit:'°',step:1,min:0,info:'ESC boost timing (modified class): advance added progressively with motor rpm. More boost: more mid-range and top speed, hotter motor. Blinky mode = 0.'},
  {id:'esc_turbo',l:'ESC turbo',t:'num',unit:'°',step:1,min:0,info:'ESC turbo timing: extra advance added at full throttle on the straight, after the turbo delay. More turbo: more top speed, much hotter motor. Blinky mode = 0.'},
  {id:'timing_total',l:'Total timing',t:'calc',unit:'motor + boost + turbo'},
  {id:'servo',l:'Servo',t:'text'},
  {id:'batt',l:'Battery',t:'text'}
 ]},
 {id:'mass',title:'Weight',zone:null,fields:[
  {id:'w_chassis',l:'Chassis weight',t:'num',unit:'g',step:1,info:'Rolling chassis with motor, ESC, servo and receiver — without battery and body.'},
  {id:'w_batt',l:'Battery weight',t:'num',unit:'g',step:1},
  {id:'body',l:'Body',t:'text'},
  {id:'w_body',l:'Body weight',t:'num',unit:'g',step:1,info:'Painted body with wing and mounts.'},
  {id:'w_total',l:'Total weight',t:'calc',unit:'chassis + battery + body'}
 ]},
 {id:'memo',title:'Memo',wide:true,zone:null,fields:[
  {id:'memo',l:'Notes',t:'area',cls:'full'}
 ]}
];

const ZONES={front:'Front end',chassis:'Chassis',center:'Centre shock',side:'Side shocks',rear:'Rear pod',tiresF:'Front tyres',tiresR:'Rear tyres',power:'Power'};
const OIL_LADDER=[100,150,200,250,300,350,400,450,500,550,600,700,800,900,1000,1250,1500,2000,2500,3000,3500,4000,5000,6000,7000,8000,9000,10000,11000,12000,12500,15000,17000,20000,25000,30000,35000,40000,50000,60000,80000,100000,150000,200000,300000,500000,1000000];

/* Manual tips by traction level (p.8, p.10, p.18, p.24) */
function manualTips(s){
  const t=s.traction; if(!t) return [];
  const tips=[], lo=t==='low', hi=t==='high';
  tips.push({ok:s.f_brace===(lo?'soft':hi?'stiff':'medium'),id:'f_brace',txt:lo?L('Front brace: soft (no brace) for low traction and asphalt.','Renfort avant : souple (sans renfort) pour faible adhérence et asphalte.')
    :hi?L('Front brace: stiff (2 braces) for high traction.','Renfort avant : raide (2 renforts) pour forte adhérence.'):L('Front brace: medium (1 brace) for most conditions.','Renfort avant : moyen (1 renfort) pour la plupart des conditions.')});
  const fp=mcount(s.flex);
  tips.push({ok:Array.isArray(s.flex)&&s.flex.length>0&&(lo?fp<=2:hi?fp>=3:fp===2),id:'flex',txt:lo?L('Chassis flex: soft (no braces) or medium for low/medium traction and asphalt.','Raideur du châssis : souple (sans renforts) ou moyen pour adhérence faible à moyenne et asphalte.')
    :hi?L('Chassis flex: medium stiff or stiff (3 or 4 brace points) for high-traction carpet.','Raideur du châssis : moyen-raide ou raide (3 ou 4 points) pour moquette à forte adhérence.'):L('Chassis flex: medium (middle + rear) for most conditions.','Raideur du châssis : moyen (milieu + arrière) pour la plupart des conditions.')});
  const k=num(s.kp_oil);
  tips.push({ok:k!=null&&(lo?k>=7000&&k<=10000:hi?k>=15000&&k<=30000:k>=10000&&k<=15000),id:'kp_oil',txt:lo?L('Kingpin oil: 7K–10K cSt for low traction and bumpy tracks.','Huile des pivots : 7K–10K cSt pour faible adhérence et piste bosselée.')
    :hi?L('Kingpin oil: 15K–30K cSt for high traction and smooth tracks.','Huile des pivots : 15K–30K cSt pour forte adhérence et piste lisse.'):L('Kingpin oil: around 10K–15K cSt.','Huile des pivots : environ 10K–15K cSt.')});
  return tips;
}

/* value bounds: physical sizes, counts and oils can't be negative; signed fields are left free */
const BOUNDS={kp_oil:[0],caster_shim:[0],f_droop:[0],kp_up:[0],kp_down:[0],f_rh:[0],rh_washer:[0],rh_shims:[0],bump_shim:[0],ack_shim:[0],ack_shim2:[0],
  f_width:[0],offset_shim:[0],c_oil:[0],c_rebound:[0,100],tube_oil:[0],shock_fr_shim:[0],shock_re_shim:[0],s_oil:[0],pod_angle:[0],rc_under:[0],rc_over:[0],
  link_fr_shim:[0],link_re_shim:[0],r_rh:[0],droop:[0],diff_oil:[0],r_width:[0],motor_shim:[0],f_dia:[0],f_time:[0],r_dia:[0],r_time:[0],glue:[0],
  laps:[0],pinion:[1],spur:[1],timing:[0],esc_boost:[0],esc_turbo:[0],w_chassis:[0],w_batt:[0],w_body:[0]};
