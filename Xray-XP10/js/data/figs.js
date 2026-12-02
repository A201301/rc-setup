/* XP10 setup — data: manual diagrams. Each key is an SVG file in svg/<key>.svg, cut from the XRAY manual
   with tools/pdftool.py (sections listed in tools/specs/xp10.json; ref = printed manual page). */
const FIGS={
  "f_spring":{"w":420,"ref":6,"cap":"Front coil springs — black C=2.1-2.3 included (XP10).","alt":"Front coil springs table"},
  "camber_kp":{"w":420,"ref":6,"cap":"Camber kingpin axles — 1° (3 dots) included.","alt":"Camber kingpin axles table"}
};
const FIELD_FIGS={"f_spring":["f_spring"],"camber":["camber_kp"]};
const figURL=k=>'svg/'+k+'.svg';
