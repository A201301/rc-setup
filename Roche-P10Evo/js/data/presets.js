/* P10W EVO2 setup — data: built-in setups shown in the Setups… dialog. To add one, define it here and add it to PRESETS. */
/* Kit initial settings as given in the manual */
const KIT={podlink:'kit',upperarm:'kit',flap1:'kit',casterblock:'kit',
  caster:'0.8',reactive:'5',f_spring:'medium',rc_shim:'0.5',ackermann:'outer',f_brace:'yes',
  deck:['1','2','3','4'],battery:'backward',r_brace:'yes',
  damper:'short',c_oil:'450',c_spring:'2.7',c_piston:'3',c_oring:'single',c_length:'74',
  s_spring:'medium',s_oil:'800',s_piston:'2',
  link_pos:'flat',pb_fr:'1',link_angle:'less',pivot_brace:'0',axle_sp:'0.5',diff_axle:'carbon'};
const KIT_NAME='Kit initial setting (manual)';

/* Built-in setups (Setups… dialog) */
const OLLIE={...KIT,driver:'Ollie Payne',track:'Eastbourne',condition:'asphalt',traction:'2',
  upperarm:'hard',flap1:'hard',casterblock:'hard',
  caster:'0.8',reactive:'5',f_spring:'medium',f_oil:'30000',camber:'-2',toe:'0',
  f_rh:'5.8',m_rh:'6',r_rh:'6.2',droop:'1.4',w_spacer:'1.5',f_width:'215',r_width:'225',
  kp_above:'1',kp_below:'0.8',shim_other:'0',
  battery:'cross',
  c_oil:'400',c_oring:'single',c_rebound:'50',c_spring:'2.5',c_piston:'3',sh_fr:'2',
  s_spring:'mhard',s_spring_o:'Yellow',s_oil:'800',s_piston:'2',
  pivot_brace:'0',pb_fr:'1',axle_sp:'0',diff:'2',
  f_tire:'GP Speed 40',f_dia:'57',f_add:'Spider Blue',f_time:'10',f_area:[true,true,true,true,true,true,true,true],
  r_tire:'GP Speed 36',r_dia:'59',r_add:'Spider Red',r_time:'20',r_area:[true,true,true,true,true,true,true,true],
  motor:'Motiv 6.5',timing:'35',pinion:'20',spur:'78',esc:'Hobbywing XR10',esc_boost:'0',esc_turbo:'0',batt:'Team Silverback',body:'Mix Lola 235',
  memo:'Source: Ollie Payne, Eastbourne — Rapide P10 (original, not EVO2) setup sheet.\n'+
   'EVO2-only settings not on the P10 sheet (deck screws, roll-centre shim, braces, damper type, side links, pod plate) are left at the kit initial setting.\n'+
   'Conditions: asphalt, outdoor, bumpy, tight. Traction marked toward low.\n'+
   'Sheet notes: Aluminium side link holders (ROC-310160). Steel screws. Zen-Racing body posts (ZenP003).\n'+
   'P10-only items with no EVO2 field: wheelbase LONG (front adjuster) / SHORT (top view) both ticked; upright spacer 0 mm; '+
   'centre shock position LOW; centre shock spacer 2 mm (entered as FR); axle height adjuster +1.5 mm position; '+
   'Ackermann steering linkage middle position, spacer 1.5 mm; upright position FRONT; side spring "Yellow"; '+
   'camber written as "2°" (entered as -2°); final ratio 3.9 and rollout 230.1 as written on the sheet.'};
const PRESETS=[{name:KIT_NAME,data:KIT},{name:'Ollie Payne – Eastbourne (P10 sheet)',data:OLLIE}];
