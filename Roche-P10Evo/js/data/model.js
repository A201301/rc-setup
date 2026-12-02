/* P10W EVO2 setup — data: handling model, setup fields (SECTIONS), bounds and manual tips.
   Loaded before js/app.js (classic script: top-level consts are shared with the other scripts). */
/* =====================================================================
   EFFECT MODEL
   Metrics: E turn-in steering, M mid-corner steering, X on-power exit steering,
            T rear traction, S stability, R responsiveness.
   fx = change in each metric per `per` units (num), per doubling (oil),
        per step (ordinal options), per screw (multi) or per option (non-ordinal options).
   src:'manual' + ref = effect direction taken from the Roche Rapide P10W EVO2 manual (page = printed page no.).
   src:'general'      = the manual gives no handling note; general pan-car tuning rule.
   No fx              = recorded only (manual gives no handling effect).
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
const MAT={t:'opt',src:'general',opts:[{v:'kit',l:'Kit',d:'Kit (standard) material: more flex, more grip, more forgiving.'},{v:'hard',l:'Hard',d:'Hard material (option): less flex, more direct and precise, slightly less grip.'}]};
const mat=(id,l,fx,zone,info)=>({...MAT,id,l,zone,info,opts:MAT.opts.map(o=>o.v==='hard'?{...o,fx}:o)});
const RIDE='Ride-height adjustment — re-check ride height after changing. No handling note in the manual.';

const SECTIONS=[
 {id:'event',title:'Event & conditions',wide:true,zone:null,fields:[
  {id:'date',l:'Date',t:'date'},
  {id:'driver',l:'Driver',t:'text'},
  {id:'track',l:'Track',t:'text'},
  {id:'event',l:'Event',t:'text'},
  {id:'condition',l:'Surface',t:'opt',opts:[{v:'carpet',l:'Carpet'},{v:'asphalt',l:'Asphalt'}],info:'Track surface. Recorded for reference.'},
  {id:'traction',l:'Traction',t:'opt',cls:'span2',opts:[{v:'5',l:'High'},{v:'4',l:'Med-high'},{v:'3',l:'Mid'},{v:'2',l:'Med-low'},{v:'1',l:'Low'}],
   info:'Track grip level. Used for the manual tips in the side panel (upper deck screws, battery layout).'},
  {id:'air',l:'Air temp',t:'num',unit:'°C',step:1},
  {id:'ttemp',l:'Track temp',t:'num',unit:'°C',step:1},
  {id:'bestlap',l:'Best lap',t:'text'},
  {id:'best5',l:'Best 5-min run',t:'text',info:'Best run over 5 minutes: laps / time, e.g. 28 / 5:04.3.'},
  {id:'qual',l:'Qualifying pos.',t:'text'},
  {id:'final',l:'Final pos.',t:'text'}
 ]},
 {id:'material',title:'Plastic material',zone:'front',fields:[
  mat('podlink','Pod link',{R:.4,T:-.3},'rear'),
  mat('upperarm','Upper arm',{R:.3,M:-.2},undefined,'Hard upper arm / eyelet: option #340055.'),
  mat('flap1','Front lower arm pivot',{R:.2,M:-.2},undefined,'Hard front lower arm pivot: option #340187.'),
  mat('casterblock','Front caster block',{R:.3,S:.2,M:-.1},undefined,'Hard upper arm caster block: option #340056.')
 ]},
 {id:'caster',title:'Caster',zone:'front',fields:[
  {id:'caster',l:'Caster spacer',t:'opt',ord:true,cls:'full',src:'general',opts:[{v:'2.0',l:'2.0 mm',s:'-1.1°'},{v:'1.2',l:'1.2 mm',s:'1.80°'},{v:'0.8',l:'0.8 mm',s:'3.25°'},{v:'0',l:'0 mm',s:'6.15°'}],
   fx:{E:-.7,X:.7,S:.8,R:-.4},info:'Thinner spacer = more caster. Kit initial setting: 0.8 mm (manual p.9). The manual gives no handling note for caster.',
   more:'More caster: smoother turn-in, more steering on corner exit, more straight-line stability.',
   less:'Less caster: sharper, more aggressive turn-in, less exit steering, livelier at speed.'},
  {id:'reactive',l:'Reactive caster',t:'opt',ord:true,cls:'full',src:'manual',ref:8,opts:[{v:'0',l:'0°'},{v:'5',l:'5°'},{v:'10',l:'10°'}],
   fx:{E:.7,M:-.6,S:-.3},info:'Upper arm reactive caster block. 5° is the basic setup (kit initial setting).',
   more:'More reactive caster angle: more entry steering, less mid-corner steering.',
   less:'Less reactive caster angle: more consistent through the corner (less entry bite).'}
 ]},
 {id:'front',title:'Front suspension',zone:'front',fields:[
  {id:'f_spring',l:'Front spring',t:'opt',ord:true,other:true,cls:'full',src:'general',opts:[{v:'soft',l:'Soft',s:'0.45×4.5'},{v:'medium',l:'Medium',s:'kit · 0.5×4.5'},{v:'hard',l:'Hard',s:'0.55×5.25'},{v:'other',l:'Other',x:true}],
   fx:{M:-.8,E:-.3,R:.8,S:.2},info:'Kit: Medium #330164. Options: Soft #330163, Hard #330015. No handling note in the manual.',
   more:'Stiffer front spring: quicker response, less mid-corner steering — suits high grip / smooth tracks.',
   less:'Softer front spring: more front grip and mid-corner steering, slower response — suits low grip / bumpy tracks.'},
  {id:'rc_shim',l:'Roll-centre shim',t:'num',unit:'mm',step:.5,per:.5,src:'manual',ref:9,fx:{E:.6,R:.5,S:-.2},
   info:'M3×7×0.5 spacer (#530028) under the upper arm mount. Kit initial setting: 1 shim (0.5 mm).',
   more:'Add shim: more initial steering, quicker cornering.',
   less:'Less / no shim: reduced initial steering, smoother cornering.'},
  {id:'ackermann',l:'Ackermann (knuckle ball)',t:'opt',src:'manual',ref:8,cls:'full',opts:[{v:'inner',l:'Inner',fx:{R:.6,E:.3},d:'Inner position: quick steering response.'},{v:'outer',l:'Outer',s:'kit',d:'Outer position (kit initial setting): mild steering response.'}],
   info:'Steering knuckle ball-stud position (upright / steering position on the setup sheet).'},
  {id:'f_oil',l:'Front damper oil',t:'oil',unit:'cst',src:'general',
   fx:{E:-.6,R:-.8,S:.8,M:.2},info:'Kingpin damping oil. No handling note in the manual.',
   more:'Thicker front damping: slower, smoother steering response, more stable.',
   less:'Thinner front damping: quicker initial response, more aggressive turn-in.'},
  {id:'camber',l:'Camber',t:'num',unit:'°',step:.25,per:1,src:'general',fx:{M:-1,E:-.4},info:'Negative = top of the tyre leans in. Upper arm turnbuckle kit length: 6.7 mm (manual p.8).',
   more:'Less negative camber: less mid-corner front grip.',
   less:'More negative camber: more mid-corner front grip (up to a point) and more even tyre wear.'},
  {id:'toe',l:'Toe per wheel',t:'num',unit:'°',step:.25,per:1,src:'general',fx:{E:-1.2,S:1,R:-.8},info:'Angle per front wheel, sign as on the Roche setup sheet: + = toe-in, − = toe-out. Steering turnbuckle kit length: 44.7 mm (manual p.12).',
   more:'More toe-in: more stable, calmer turn-in.',
   less:'More toe-out: sharper turn-in, less straight-line stability.'},
  {id:'f_rh',l:'Front ride height',t:'num',unit:'mm',step:.1,per:1,src:'general',fx:{E:.4,M:.5,R:-.5,S:-.2},
   more:'Higher front: more weight transfer and front grip, slower response.',
   less:'Lower front: lower CoG, sharper response, less front grip on bumps.'},
  {id:'h_spacer',l:'Height spacers',t:'num',unit:'mm',step:.25,info:'Aluminium height adjust spacers under the front bulkheads (0.5–2.0 mm options, manual p.10). '+RIDE},
  {id:'kp_above',l:'Shims above arm',t:'num',unit:'mm',step:.1,info:'0.4 mm king pin shims (#530020). '+RIDE},
  {id:'kp_below',l:'Shims below arm',t:'num',unit:'mm',step:.1,info:'0.4 mm king pin shims (#530020). '+RIDE},
  {id:'f_width',l:'Front width',t:'num',unit:'mm',step:.5,per:1,src:'general',fx:{E:-.15,M:-.15,S:.2},
   more:'Wider front: more stable, slightly less steering.',
   less:'Narrower front: more steering and agility, less stable.'},
  {id:'w_spacer',l:'Width spacers',t:'num',unit:'mm',step:.5,per:1,src:'general',fx:{E:-.3,M:-.3,S:.4},
   more:'More width spacers: wider front — more stable, slightly less steering.',
   less:'Fewer width spacers: narrower front — more steering, less stable.'},
  {id:'shim_other',l:'Other shims',t:'num',unit:'mm',step:.25,info:'Any other front geometry shims. Recorded only.'},
  {id:'f_brace',l:'Front chassis brace',t:'opt',src:'manual',ref:10,zone:'front',opts:[{v:'yes',l:'Fitted',fx:{R:.7,E:.2},d:'Front brace fitted: increased steering response.'},{v:'no',l:'Removed',d:'Front brace removed: softer, less steering response.'}]}
 ]},
 {id:'chassis',title:'Chassis & layout',zone:'chassis',fields:[
  {id:'deck',l:'Upper deck screws',t:'multi',cls:'full',src:'manual',ref:4,
   opts:[{v:'1',l:'1'},{v:'2',l:'2'},{v:'3',l:'3'},{v:'4',l:'4'},{v:'0',l:'Deck removed',x:true}],
   fx:{R:.35,M:-.25,T:-.25,S:.1},
   info:'Upper deck flex: select the screws fitted. Manual: High traction 1-2-3-4 (kit initial) · Medium 1-3-4 · Low-medium 3-4 · Low traction: remove the deck.',
   more:'More deck screws: stiffer chassis — sharper response, less flex/grip. Manual: for higher traction.',
   less:'Fewer deck screws: more chassis flex — more grip, smoother. Manual: for lower traction.'},
  {id:'battery',l:'Battery position',t:'opt',cls:'full',src:'manual',ref:16,opts:[
   {v:'forward',l:'Inline forward',fx:{E:.4,M:.3,T:-.3},d:'Inline, forward: more corner speed (manual, for high traction); weight forward adds entry steering.'},
   {v:'backward',l:'Inline backward',s:'kit',d:'Inline, backward (kit initial setting): more corner speed — recommended for high-traction surfaces.'},
   {v:'cross',l:'Cross chassis',fx:{E:-.4,R:-.5,S:.5,M:-.2},d:'Cross-chassis: more neutral handling, less steering response — recommended for low-traction surfaces.'}],
   info:'Manual p.16–17: inline = more corner speed (high traction); cross-chassis = more neutral, less steering response (low traction). Battery position changes steering on corner entry.'},
  {id:'servo_fb',l:'Servo position (F/B)',t:'opt',ord:true,src:'manual',ref:11,opts:[{v:'forward',l:'Forward'},{v:'middle',l:'Middle'},{v:'backward',l:'Backward'}],
   info:'Three-step forward/backward servo mount: changes the Ackermann. The manual gives no direction of effect — evaluate on track.'},
  {id:'servo_mm',l:'Servo offset',t:'num',unit:'mm',step:.5,info:'Servo position offset.'},
  {id:'servo_top',l:'Servo L/R position',t:'text',info:'Adjustable servo mount: move the servo for better left/right weight balance (manual p.11).'},
  {id:'r_brace',l:'Rear chassis brace',t:'opt',src:'manual',ref:3,zone:'rear',opts:[{v:'yes',l:'Fitted',fx:{S:.7,T:.2},d:'Rear chassis brace fitted: increased rear stability.'},{v:'no',l:'Removed',d:'Rear chassis brace removed: less rear stability, freer rear.'}]},
  {id:'m_rh',l:'Ride height (mid)',t:'num',unit:'mm',step:.1,info:'Ride height measured at the chassis middle.'}
 ]},
 {id:'center',title:'DVS-V3 rear center shock',zone:'center',fields:[
  {id:'damper',l:'Damper type',t:'opt',src:'manual',ref:14,opts:[{v:'short',l:'Short',s:'kit',d:'Short damper (kit initial setting): more steering response, quicker direction changes.'},{v:'long',l:'Long',fx:{T:.6,S:.3,R:-.5,E:-.3},d:'Long damper (extension post #310180, front mount forward): better over bumps, improved on-power traction.'}]},
  {id:'c_oil',l:'Oil',t:'oil',unit:'cst',src:'general',fx:{E:.6,T:-.5,S:.4,R:.3},info:'Kit: 450 cst (manual p.13). No handling note in the manual.',
   more:'Thicker centre shock oil: more turn-in, more stable in transitions, slightly less rear grip.',
   less:'Thinner centre shock oil: more rear traction, smoother, less turn-in.'},
  {id:'c_spring',l:'Spring',t:'opt',ord:true,other:true,cls:'full',src:'general',opts:[{v:'2.5',l:'2.5',s:'soft'},{v:'2.6',l:'2.6',s:'med-soft'},{v:'2.7',l:'2.7',s:'med · kit'},{v:'other',l:'Other',x:true}],fx:{E:.5,T:-.5,R:.5},
   info:'20 mm DVS-V2 damper springs (manual p.13). No handling note in the manual.',
   more:'Stiffer centre spring: more turn-in and response, less rear traction.',
   less:'Softer centre spring: more rear traction, smoother.'},
  {id:'c_piston',l:'Piston',t:'opt',src:'general',opts:[{v:'3',l:'3 holes',s:'kit',d:'3-hole piston (kit): more damping — more turn-in, more stable.'},{v:'4',l:'4 holes',fx:{E:-.4,T:.4,S:-.3},d:'4-hole piston (option #340086): less damping — more rear traction, less turn-in.'}]},
  {id:'c_oring',l:'O-ring',t:'opt',src:'general',opts:[{v:'single',l:'Single',s:'kit',d:'Single O-ring: less seal friction — freer shock.'},{v:'double',l:'Double',fx:{E:.2,S:.3,R:-.2},d:'Double O-ring: more friction/damping — more stable.'}]},
  {id:'c_rebound',l:'Rebound',t:'num',unit:'%',step:5,per:10,src:'general',fx:{T:.3,S:.2,R:-.2},
   more:'More rebound: pod is pushed down more — more on-power traction and stability.',
   less:'Less rebound: freer pod movement — more responsive.'},
  {id:'c_length',l:'Length',t:'num',unit:'mm',step:.1,src:'manual',ref:13,info:'Shock length sets the rear droop (twist the ball end). Kit: 74 mm. Record the resulting droop in the Droop field — that is where the effect is counted.'},
  {id:'shock_pos',l:'Shock front mount (14 steps)',t:'num',unit:'step',step:1,info:'14-step centre shock front mount position on the graphite top plate (manual p.14). The manual gives no handling note. The rear mount is the Upper pod plate setting.'},
  {id:'sh_fr',l:'Shock spacer FR',t:'num',unit:'mm',step:.5,info:'Centre shock mount spacer (front). Recorded only.'},
  {id:'sh_rr',l:'Shock spacer RR',t:'num',unit:'mm',step:.5,info:'Centre shock mount spacer (rear). Recorded only.'}
 ]},
 {id:'side',title:'Micro side shocks',zone:'side',fields:[
  {id:'s_spring',l:'Spring',t:'opt',other:true,cls:'full',src:'general',opts:[{v:'medium',l:'Medium',s:'kit · 1.1×8.25',d:'Medium side springs (kit): more roll — more rear grip.'},{v:'mhard',l:'M.Hard',s:'1.1×7.25',fx:{E:.4,T:-.5,R:.5},d:'Medium-hard side springs (option #330011): less roll — more turn-in and response, less rear grip.'},{v:'other',l:'Other'}]},
  {id:'s_oil',l:'Oil',t:'oil',unit:'cst',src:'general',fx:{S:.6,E:.3,T:-.3,R:-.3},info:'Kit: 800 cst (manual p.5). No handling note in the manual.',
   more:'Thicker side shock oil: slower pod roll — more stable, a bit more turn-in.',
   less:'Thinner side shock oil: faster roll — more rear grip and responsiveness.'},
  {id:'s_rebound',l:'Rebound',t:'num',unit:'%',step:5,per:10,src:'general',fx:{T:.2,S:.1},info:'Manual: make sure both side shocks have the same rebound.',
   more:'More side rebound: more mid-corner rear grip.',
   less:'Less side rebound: freer roll, slightly less rear support.'},
  {id:'s_piston',l:'Piston',t:'opt',src:'general',opts:[{v:'2',l:'2 holes',s:'kit',d:'2-hole piston (kit): more damping — more stable.'},{v:'3',l:'3 holes',fx:{S:-.4,T:.3,R:.2},d:'3-hole piston: less damping — more rear grip and quicker reactions.'}]}
 ]},
 {id:'rear',title:'Rear pod & links',zone:'rear',fields:[
  {id:'link_pos',l:'Side link position',t:'opt',ord:true,cls:'full',src:'manual',ref:2,opts:[{v:'up',l:'Angle up',s:'no shim'},{v:'flat',l:'Flat',s:'1 mm · kit'},{v:'down',l:'Angle down',s:'more shims'}],
   fx:{S:.6,T:.3,M:-.6},info:'1 mm spacers (#510029) under the side link mount.',
   more:'Side link angled down (more shims): increased rear stability, reduced mid-corner steering.',
   less:'Side link angled up (less shim): more mid-corner steering, less stability.'},
  {id:'pb_fr',l:'Side link shim (front)',t:'num',unit:'mm',step:.5,host:'link_pos',src:'manual',ref:2,info:'Spacers #510029 (1 mm) under the front pivot ball of the side link, on the chassis mount: 0 = angle up, 1 mm = flat (kit), more = angle down. Linked to the side link position above.'},
  {id:'link_angle',l:'Side link angle',t:'opt',src:'manual',ref:2,opts:[{v:'less',l:'Angle less',s:'kit',d:'Side link angle less (kit initial setting): basic setup, easy to drive.'},{v:'more',l:'Angle more',fx:{M:.6,E:.2,S:-.3},d:'Side link angle more: increased in-corner steering and speed.'}],
   info:'Side link angle adjuster (#210234) orientation.'},
  {id:'pod_plate',l:'Upper pod plate',t:'opt',src:'manual',ref:4,opts:[{v:'forward',l:'Forward',fx:{S:.5,T:.3},d:'Forward position: more stable on-power.'},{v:'rearward',l:'Rearward',fx:{X:.6,S:-.2},d:'Rearward position: more on-power steering.'}],
   info:'Graphite upper pod plate mounting position. (Not on the paper sheet — added from the manual.)'},
  {id:'pivot_brace',l:'Center pivot brace',t:'opt',src:'manual',ref:2,opts:[{v:'0',l:'0',s:'kit'},{v:'-0.5',l:'-0.5',fx:{S:.6,T:.3},d:'-0.5 mm sliding centre pivot (#210208): lower centre pivot — increased rear stability.'}]},
  {id:'r_rh',l:'Rear ride height',t:'num',unit:'mm',step:.1,per:1,src:'general',fx:{T:.5,E:.3,R:-.5,S:-.2},
   more:'Higher rear: more weight transfer — more rear grip and turn-in, less responsive.',
   less:'Lower rear: more responsive, less weight transfer.'},
  {id:'droop',l:'Droop',t:'num',unit:'mm',step:.1,per:1,src:'general',fx:{T:.6,M:.3,R:-.5},info:'Rear droop is set with the centre shock length (manual p.13).',
   more:'More droop: more weight transfer — more grip on bumpy / low-grip tracks, slower response.',
   less:'Less droop: more direct and responsive — better on smooth, high-grip tracks.'},
  {id:'axle_sp',l:'Axle height spacer',t:'num',unit:'mm',step:.25,info:'Axle height adjuster shim (kit initial 0.5 mm, manual p.6). Sets rear ride height — choose by tyre diameter, same thickness left and right.'},
  {id:'r_width',l:'Rear width',t:'num',unit:'mm',step:.5,info:'Overall rear width.'},
  {id:'diff',l:'Diff setting',t:'opt',ord:true,cls:'full',src:'general',opts:[{v:'1',l:'Tight'},{v:'2',l:'▸'},{v:'3',l:'Medium'},{v:'4',l:'▸'},{v:'5',l:'Loose'}],fx:{E:.3,X:.5,T:-.3,S:-.4},
   info:'Manual p.7: tighten the M4 nut gently until the diff doesn\'t slip under power — never over-tighten.',
   more:'Looser diff: more steering (especially on exit), less drive and stability on power.',
   less:'Tighter diff: more on-power drive and stability, less steering.'},
  {id:'diff_axle',l:'Differential axle',t:'opt',src:'general',opts:[{v:'carbon',l:'Carbon',s:'kit',d:'Carbon axle (kit): lighter — more agile.'},{v:'steel',l:'Steel',fx:{T:.3,S:.4,R:-.4},d:'Lightweight steel axle (option #430045): more mass low at the rear — more traction and stability.'}]}
 ]},
 {id:'tires',title:'Tyres',zone:'tiresF',wide:true,fields:[
  {sub:'Front'},
  {id:'f_tire',l:'Front tyre',t:'text',zone:'tiresF'},
  {id:'f_dia',l:'Front diameter',t:'num',unit:'mm',step:.1,per:1,src:'general',fx:{E:.3,M:.3},zone:'tiresF',
   more:'Larger front tyres: more front grip and steering, raises the front.',
   less:'Smaller front tyres: less front grip, lowers front ride height.'},
  {id:'f_add',l:'Front additive',t:'text',zone:'tiresF'},
  {id:'f_time',l:'Front additive time',t:'num',unit:'min',step:1,per:1,src:'general',fx:{E:.3,M:.4},zone:'tiresF',
   more:'More front additive time: more front grip — more steering.',
   less:'Less front additive time: less front grip — less steering.'},
  {id:'f_area',l:'Front additive area',t:'bands',src:'general',fx:{E:.8,M:1},zone:'tiresF',info:'Click stripes to mark where additive is applied.',
   more:'More front additive coverage: more steering.',less:'Less front additive coverage: less steering.'},
  {sub:'Rear'},
  {id:'r_tire',l:'Rear tyre',t:'text',zone:'tiresR'},
  {id:'r_dia',l:'Rear diameter',t:'num',unit:'mm',step:.1,per:1,src:'general',fx:{T:.3},zone:'tiresR',info:'Also sets rollout; choose the axle height spacer to suit (manual p.6).',
   more:'Larger rear tyres: more rear grip and longer rollout (more top speed).',
   less:'Smaller rear tyres: shorter rollout (more punch), lower rear.'},
  {id:'r_add',l:'Rear additive',t:'text',zone:'tiresR'},
  {id:'r_time',l:'Rear additive time',t:'num',unit:'min',step:1,per:1,src:'general',fx:{T:.5},zone:'tiresR',
   more:'More rear additive time: more rear traction.',
   less:'Less rear additive time: less rear traction — more steering.'},
  {id:'r_area',l:'Rear additive area',t:'bands',src:'general',fx:{T:1.5},zone:'tiresR',info:'Click stripes to mark where additive is applied.',
   more:'More rear additive coverage: more rear traction.',less:'Less rear additive coverage: less rear traction.'}
 ]},
 {id:'power',title:'Power & gearing',zone:'power',wide:true,fields:[
  {id:'motor',l:'Motor',t:'text',unit:'turns'},
  {id:'rotor',l:'Rotor',t:'num',unit:'mm',step:.1},
  {id:'pinion',l:'Pinion',t:'num',unit:'T',step:1,info:'64 pitch.'},
  {id:'spur',l:'Spur',t:'num',unit:'T',step:1,info:'Roche 64 pitch spurs: 70T, 72T (TDD), 76T, 80T, 84T, 88T, 90T, 92T, 96T (DD).'},
  {id:'fdr',l:'Final ratio',t:'calc'},
  {id:'rollout',l:'Rollout',t:'calc'},
  {id:'esc',l:'ESC',t:'text'},
  {id:'timing',l:'Motor timing',t:'num',unit:'°',step:1,min:0},
  {id:'esc_boost',l:'ESC boost',t:'num',unit:'°',step:1,min:0,info:'ESC boost timing (modified class): advance added progressively with motor rpm. More boost: more mid-range and top speed, hotter motor. Blinky mode = 0.'},
  {id:'esc_turbo',l:'ESC turbo',t:'num',unit:'°',step:1,min:0,info:'ESC turbo timing: extra advance added at full throttle on the straight, after the turbo delay. More turbo: more top speed, much hotter motor. Blinky mode = 0.'},
  {id:'timing_total',l:'Total timing',t:'calc',unit:'motor + boost + turbo'},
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
const OIL_LADDER=[100,150,200,250,300,350,400,450,500,550,600,700,800,900,1000,1250,1500,2000,2500,3000,3500,4000,5000,6000,7000,8000,10000,12500,15000,20000,25000,30000,35000,40000,50000,60000,80000,100000,150000,200000,300000,500000,1000000];

/* Manual tips by traction level (p.4, p.16–17) */
function manualTips(s){
  const t=+s.traction; if(!t) return [];
  const tips=[];
  const deckWant=t>=5?['1','2','3','4']:t===4?['1','3','4']:t===3?['1','3','4']:t===2?['3','4']:['0'];
  const deckLbl=t>=5?L('screws 1-2-3-4 (high traction)','vis 1-2-3-4 (forte adhérence)'):t>=3?L('screws 1-3-4 (medium traction)','vis 1-3-4 (adhérence moyenne)'):t===2?L('screws 3-4 (low-medium traction)','vis 3-4 (adhérence faible à moyenne)'):L('deck removed (low traction)','platine retirée (faible adhérence)');
  const have=Array.isArray(s.deck)?s.deck.slice().sort().join(','):'';
  tips.push({ok:have===deckWant.slice().sort().join(','),id:'deck',txt:L('Upper deck: manual suggests ','Platine supérieure : le manuel conseille ')+deckLbl+'.'});
  const bWant=t>=4?['forward','backward']:t<=2?['cross']:null;
  if(bWant) tips.push({ok:bWant.includes(s.battery),id:'battery',txt:t>=4?L('Battery: inline layout recommended for high traction (more corner speed).','Batterie : en long recommandé pour forte adhérence (plus de vitesse en courbe).'):L('Battery: cross-chassis recommended for low traction (more neutral).','Batterie : en travers recommandé pour faible adhérence (plus neutre).')});
  return tips;
}

/* value bounds: physical sizes, counts and oils can't be negative; signed fields (camber, toe, temps, servo offset) are left free */
const BOUNDS={rc_shim:[0],f_oil:[0],f_rh:[0],h_spacer:[0],kp_above:[0],kp_below:[0],f_width:[0],w_spacer:[0],shim_other:[0],m_rh:[0],w_chassis:[0],w_batt:[0],w_body:[0],
  c_oil:[0],c_rebound:[0,100],c_length:[0],shock_pos:[1,14],sh_fr:[0],sh_rr:[0],s_oil:[0],s_rebound:[0,100],pb_fr:[0],r_rh:[0],droop:[0],
  axle_sp:[0],r_width:[0],f_dia:[0],f_time:[0],r_dia:[0],r_time:[0],rotor:[0],pinion:[1],spur:[1],timing:[0],esc_boost:[0],esc_turbo:[0]};
