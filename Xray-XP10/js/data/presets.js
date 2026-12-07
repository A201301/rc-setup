/* XP10 setup — data: built-in setups shown in the Setups… dialog. To add one, define it here and add it to PRESETS. */

/* Out-of-the-box car: the initial settings of the XRAY X10'26 & XP10 manual ("INITIAL SETTING" / "INCLUDED XP10").
   This is the default baseline (KIT / KIT_NAME are the names js/app.js uses for it).
   It is the only built-in XRAY setup. It starts from the XRAY basic sheet values (js/data/basic-setup.js,
   read from the official filled sheet by tools/sheet_layout.py; not offered as a setup of its own)
   and replaces the values where the manual gives a different initial setting.
   Values the manual does not give (ride heights, droop, widths, diff, shock angle shims…)
   stay as on the XRAY basic sheet. */
const KIT={...BASIC,
  event:'',
  kp_oil:'10000',     /* manual p.10: 10K cSt included (basic sheet: 15K) */
  kp_up:'0.3',        /* manual p.10: 0.3 mm above the steering block (0.2 + 0.1 steel shims; basic sheet: 0) */
  pod_link:'outer',   /* manual p.15: outer position is the initial setting (basic sheet: middle) */
  ecc_bush:'l0.5',    /* manual p.20: 0.5 bushing, orientation lower (basic sheet: lower 1.0) */
  c_oil:'700',        /* manual p.21: 700 cSt included for the center shock (basic sheet: 2000) */
  ack_shim2:'0',      /* manual p.25: no Ackermann shims for the initial setting (basic sheet: 3) */
  toe:'0',            /* owner's choice: the manual gives no toe value, only 43 mm steering links (p.27); basic sheet: 1° */
  s_oil:'10000'       /* manual p.18: 10K cSt included */
};
const KIT_NAME='Manual initial setting (out of the box)';

/* Alexander Hagberg (XRAY factory driver) — PRO10 EuroCup, MRTE, 04/07/2026.
   Typed from his setup sheet (Xray-XP10/doc/xray-x10-alexander-hagberg-eurocup10-evry.png, not published). */
const HAGBERG={
  event:'PRO10 Eurocup',track:'MRTE',driver:'Alexander Hagberg',date:'2026-07-04',
  ttemp:'50',qual:'1',bestlap:'13.1',laps:'23',rtime:'5:10',condition:'asphalt',layout:'fast',traction:'high',
  f_spring:'other',f_spring_o:'1.8 long',kp_oil:'20000',caster:'7.5',caster_shim:'5',camber:'other',camber_o:'2.5',
  f_droop:'1.25',kp_up:'0.1',kp_down:'1.25',f_rh:'6.2',rh_washer:'5',rh_shims:'0',bump_shim:'1',
  f_brace:'stiff',w_axle:'trail',st_block:'alu',ack_pos:'inside',ack_shim:'0',ack_shim2:'3',servo_saver:'adj_in',linkage:'1',
  f_width:'215',toe:'0.75',wheelbase:'std',steer_lock:'24',offset_shim:'0',
  chassis:'carbon',flex:['front','midfront','middle'],battery_type:'mid',servo_size:'standard',servo_mount:'fixed',servo_post:'1',
  c_type:'shock',c_oil:'2000',c_rebound:'0',shock_re_shim:'2',b_type:'straight',b_rate:'X-stiff long',s_spring:'1.5',s_oil:'60000',
  pod_angle:'0.8',rc_over:'1',rc_under:'0',pivot_pos:'middle',link_fr_shim:'2',link_re_shim:'0',pod_link:'middle',ecc_bush:'h0.5',
  r_rh:'6.8',droop:'1.25',diff_type:'ball',diff:'5',r_axle:'steel',r_width:'233',motor_shim:'0',
  f_tire:'Hot Race 37',r_tire:'Hot Race 30',f_dia:'56.5',r_dia:'57.5',f_add:'Spider Red',r_add:'Spider Red',
  f_time:'60',r_time:'60',f_wipe:'8',r_wipe:'8',
  f_area:[true,true,true,true,true,true,true,true],r_area:[true,true,true,true,true,true,true,true],
  motor:'HW G3 4.5T',esc:'HW XR10 PRO G3',servo:'Sanwa PGS-LHR',batt:'Team EAM 7700',spur:'81',pinion:'14',
  body:'Mirage 0.5mm, 148mm height, side wings 28mm above body',
  memo:'X12 side dampers used, C=1.5 spring (side oil written 600 on his sheet: a typo for 60K cSt, the usual 50-60K range for X12 side dampers). X-stiff rear long bump spring. Front brace - 1x mounted below arm.\n'+
   'Sheet notes: front shock shim written as "Nut"; additive area "Full"; rollout 31 mm as written.'};
const PRESETS=[
  {name:KIT_NAME,data:KIT},
  {name:'Alexander Hagberg – PRO10 EuroCup, MRTE (2026-07-04)',data:HAGBERG}
];
