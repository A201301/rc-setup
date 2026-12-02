/* XP10 setup — data: manual diagrams. Each key is an SVG file in svg/<key>.svg, cut from the XRAY manual
   with tools/pdftool.py (sections listed in tools/specs/xp10.json; ref = printed manual page; w = max width in px). */
const FIGS={
  "caster":{"w":430,"ref":7,"cap":"Caster: shims under the front ball — 2.0 mm front − 0 mm rear = 3° (initial setting).","alt":"Caster adjustment shims and caster table"},
  "wheelbase":{"w":300,"ref":7,"cap":"Wheelbase: front arm rear position = short, front position = long; middle = initial setting.","alt":"Short and long wheelbase positions"},
  "rh_shims":{"w":260,"ref":7,"cap":"Ride height shims under the arms: 0.4 mm black, 0.6 mm gold, 2.5 mm carbon.","alt":"Ride height shims"},
  "f_brace":{"w":760,"ref":8,"cap":"Front suspension flex: soft (no brace), medium (1 brace, initial setting), stiff (2 braces).","alt":"Front brace soft, medium and stiff"},
  "w_axle":{"w":400,"ref":8,"cap":"Option #375222: front wheel axle with 1 mm less trail.","alt":"Front wheel axle 1 mm less trail"},
  "bump_steer":{"w":480,"ref":8,"cap":"Bump steer: shim under the steering link ball — 2 mm initial setting.","alt":"Bump steer shim"},
  "ackermann":{"w":760,"ref":8,"cap":"Steering blocks: outside hole = less Ackermann, inside hole = more Ackermann (initial setting).","alt":"Steering block Ackermann holes"},
  "camber":{"w":760,"ref":9,"cap":"Camber: kingpin axles 0.5° (4 dots), 1° (3 dots, initial setting), 1.5° (1 dot); the dot faces outside.","alt":"Camber kingpin axles"},
  "camber_kp":{"w":420,"ref":6,"cap":"Camber kingpin axles — 1° (3 dots) included.","alt":"Camber kingpin axles table"},
  "droop_shims":{"w":440,"ref":10,"cap":"Front droop and ride height: shims above (0.5 + 0.2 + 0.1 mm) and below (2 × 1.0 mm) the steering block — initial setting.","alt":"Kingpin shims above and below the steering block"},
  "kp_oil":{"w":560,"ref":10,"cap":"Kingpin oil: 7K–10K cSt for low traction & bumpy tracks, 15K–30K for high traction & smooth tracks; 10K included.","alt":"Kingpin oil by traction"},
  "f_spring":{"w":420,"ref":10,"cap":"Front coil springs — black C=2.1-2.3 included (XP10); softer / harder springs.","alt":"Front coil springs table"},
  "pod_angle":{"w":760,"ref":12,"cap":"Pod angle: anti-squat (gap below 3.5 mm), straight (3.5 mm, initial setting), pro-squat (bigger gap).","alt":"Pod anti-squat, straight and pro-squat"},
  "pivot":{"w":760,"ref":14,"cap":"Pivot mounting: rearward (no ball stud shim), middle (2 mm shim, initial setting), forward (4 mm shims).","alt":"Pivot mounting positions"},
  "roll_center":{"w":760,"ref":14,"cap":"Rear roll center: lower (no shim), standard (1 mm, initial setting), higher (2 mm) \u2014 make the opposite change above the rear pivot holder.","alt":"Rear roll center shims"},
  "pod_link":{"w":320,"ref":15,"cap":"Pod linkage position: outer (initial setting) or middle \u2014 do not use the inner position.","alt":"Pod linkage positions"},
  "link_shims":{"w":760,"ref":15,"cap":"Side link shims: less shims (more in-corner steering), straight 2 mm (initial setting), more shims (not recommended).","alt":"Side link shims 0, 2 and 4 mm"},
  "bump_spring":{"w":760,"ref":16,"cap":"Rear bump spring: stiffer / softer, conical-progressive or straight-linear, and spring tables.","alt":"Rear bump springs"},
  "side_springs":{"w":320,"ref":16,"cap":"Side springs: C=0.5 to 1.8 \u2014 C=1.2 black included (XP10).","alt":"Side springs table"},
  "side_oil":{"w":560,"ref":18,"cap":"Side tubes: oil on the composite tube, 10K cSt included \u2014 harder oils for high traction, softer for low traction or asphalt.","alt":"Side tube oil"},
  "ecc_bush":{"w":420,"ref":20,"cap":"Rear axle eccentric bushings set the rear pod ride height \u2014 same bushing on both sides.","alt":"Rear eccentric bushings"},
  "rear_width":{"w":760,"ref":20,"cap":"Rear track-width: keep the hole in the pod lower plate centred between the rear wheels.","alt":"Rear track-width"},
  "diff":{"w":260,"ref":20,"cap":"Ball diff: tighten the nut gently so the diff does not slip under power \u2014 never over-tighten.","alt":"Ball diff nut"},
  "flex":{"w":760,"ref":24,"cap":"Chassis flex: soft (no braces), medium (middle + rear), medium stiff (+ middle-front), stiff (+ front, initial setting).","alt":"Chassis flex side brace points"},
  "shock_angle":{"w":760,"ref":25,"cap":"Center shock angle: more shim at the rear = more angle (progressive, more on-power steering); more shim at the front = less angle (linear, more stable, initial setting).","alt":"Center shock angle"},
  "servo_saver":{"w":760,"ref":25,"cap":"Servo saver and Ackermann shims; HUDY alu adjustable (#293351, 3 Ackermann positions) and fixed (#293350) servo savers.","alt":"Servo saver and Ackermann setting"},
  "shock_set":{"w":320,"ref":25,"cap":"Option: #378003 shock absorber with spring (the rear bump spring is then removed) and its springs C=1.8 to 3.1.","alt":"Optional shock absorber set"},
  "servo_mount":{"w":760,"ref":26,"cap":"Servo mount: fixed for a standard servo, floating for a mid-size or micro servo.","alt":"Fixed and floating servo mount"},
  "battery":{"w":760,"ref":30,"cap":"Battery type: short or mid-size pack sets the backstop position; keep a very small amount of play.","alt":"Battery type and backstops"},
  "f_width":{"w":380,"ref":31,"cap":"Front track-width: shim behind the wheel bearing \u2014 wider = easier, less steering; narrower = more steering, more responsive.","alt":"Front track-width"}
};
const FIELD_FIGS={
  "caster":["caster"],"caster_shim":["caster"],"wheelbase":["wheelbase"],"rh_washer":["rh_shims"],
  "f_brace":["f_brace"],"w_axle":["w_axle"],"bump_shim":["bump_steer"],"ack_pos":["ackermann"],
  "camber":["camber","camber_kp"],"f_droop":["droop_shims"],"kp_up":["droop_shims"],"kp_down":["droop_shims"],
  "kp_oil":["kp_oil"],"f_spring":["f_spring"],
  "pod_angle":["pod_angle"],"pivot_pos":["pivot"],"rc_under":["roll_center"],"rc_over":["roll_center"],"pod_link":["pod_link"],
  "link_fr_shim":["link_shims"],"link_re_shim":["link_shims"],"b_type":["bump_spring"],"b_rate":["bump_spring"],"s_spring":["side_springs"],
  "s_oil":["side_oil"],"ecc_bush":["ecc_bush"],"r_rh":["ecc_bush"],"r_width":["rear_width"],"diff":["diff"],
  "flex":["flex"],"shock_fr_shim":["shock_angle"],"shock_re_shim":["shock_angle"],"servo_saver":["servo_saver"],"ack_shim":["servo_saver"],"ack_shim2":["servo_saver"],
  "linkage":["servo_saver"],"c_type":["shock_set"],"servo_mount":["servo_mount"],"servo_size":["servo_mount"],"battery_type":["battery"],"f_width":["f_width"]
};
const figURL=k=>'svg/'+k+'.svg';
