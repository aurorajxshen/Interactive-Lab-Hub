"""Rebuild code-derived SVG documentation, not student concept sketches. Standard library only."""
from pathlib import Path
from html import escape
OUT=Path(__file__).resolve().parents[1]/'assets/diagrams'
OUT.mkdir(parents=True,exist_ok=True)
BG='#f8f5ee';INK='#25372d';GREEN='#43745a';GOLD='#b46b2a';BLUE='#34618a'
class Drawing:
 def __init__(self,title,subtitle,w=1440,h=960):
  self.w,self.h=w,h
  self.items=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img"><title>{escape(title)}</title><desc>{escape(subtitle)}</desc><defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="{GREEN}"/></marker></defs><rect width="100%" height="100%" fill="{BG}"/>']
  self.text(44,54,title,30);self.text(44,85,subtitle,17)
 def text(self,x,y,text,size=18,color=INK):
  self.items.append(f'<text x="{x}" y="{y}" font-family="Arial, sans-serif" font-size="{size}" fill="{color}">{escape(text)}</text>')
 def rect(self,x,y,w,h,fill='#fff',stroke=GREEN):
  self.items.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="14" fill="{fill}" stroke="{stroke}" stroke-width="2"/>')
 def box(self,x,y,w,h,title,lines=(),pcb=False):
  self.rect(x,y,w,h,'#e5eee2' if pcb else '#ffffff')
  if pcb:
   for cx,cy in [(x+12,y+12),(x+w-12,y+12),(x+12,y+h-12),(x+w-12,y+h-12)]:
    self.items.append(f'<circle cx="{cx}" cy="{cy}" r="4" fill="{BG}" stroke="{GREEN}"/>')
   # Mounting holes distinguish PCB shapes without obscuring labels.
  self.text(x+22,y+35,title,21)
  for i,line in enumerate(lines):self.text(x+22,y+65+25*i,line,16)
 def line(self,points,color=GREEN,arrow=True):
  pts=' '.join(f'{x},{y}' for x,y in points)
  self.items.append(f'<polyline points="{pts}" fill="none" stroke="{color}" stroke-width="3"'+(' marker-end="url(#arrow)"' if arrow else '')+'/>')
 def save(self,name):
  self.text(44,self.h-24,'Documentation diagram • derived from the archived implementation • not an original exploration sketch',14)
  (OUT/(name+'.svg')).write_text(''.join(self.items)+'</svg>')

d=Drawing('System architecture','Two Raspberry Pis; one laptop. The submitted primary path is the action-specific classifier.')
d.box(45,135,380,165,'Wearable sensing',('LH + HF: LSM6DS3 family','RH: BNO055; HS: MSA311','Four channels on one I2C mux'),True)
d.box(45,350,380,165,'Utensil stations',('4 × APDS9960 + 1 × VCNL4040','Knife, chopsticks, spatula, salt, pepper','Separate I2C mux on utensil Pi'),True)
d.box(500,135,420,165,'Motion Pi',('motion_capture.py → motion_live.py','Independent head / hand detectors','sensor_recovery.py + safe_mux.py'),True)
d.box(500,350,420,165,'Utensil Pi',('utensil_detection_updated.py','Debounced presence + validity','MQTT state publisher'),True)
d.line([(425,215),(500,215)]);d.line([(425,430),(500,430)])
d.box(990,350,405,165,'Course MQTT broker',('farlab.infosci.cornell.edu:1883','IDD/jianing-kitchen/utensil/state','Network service; not an IMU bus'))
d.line([(920,430),(990,430)])
d.box(500,585,420,145,'Bridge on motion Pi',('sensor_bridge.py + utensil_mqtt.py','HTTP SSE :8765/events + /health'))
d.line([(710,300),(950,300),(950,560),(710,560),(710,585)])
d.line([(1190,515),(1190,655),(920,655)]);d.text(998,627,'MQTT subscription',16)
d.box(45,585,380,145,'Mac SSH tunnel',('127.0.0.1:18765 → Pi :8765','Keep the SSH -N terminal open'))
d.line([(500,655),(425,655)])
d.box(45,790,875,100,'Browser: React + TypeScript + Vite :5173',('Recipe state → visual/audio feedback → localStorage session memory',))
d.line([(235,730),(235,790)])
d.box(990,755,405,135,'Explicit user confirmation',('Forward = complete; right = next','Left = undo / return','Tool gates and manual overrides'))
d.line([(990,822),(920,822)])
d.save('system-architecture')

d=Drawing('Sensor wiring and channel map','Reference reconstruction: verify your actual Pi-to-Qwiic adapter and mounted board labels.',h=1120)
d.box(45,135,370,175,'Raspberry Pi GPIO / I2C1',('Physical pin 1 → 3.3 V','Physical pin 3 → SDA (GPIO2)','Physical pin 5 → SCL (GPIO3)','Physical pin 6 → GND'),True)
d.box(500,135,410,175,'Qwiic adapter or breakout cable',('Red: 3.3 V    Black: GND','Blue: SDA      Yellow: SCL','JST-SH 4-pin, 1 mm pitch','Use labels; do not assume cable colors'),True)
d.line([(415,220),(500,220)])
d.box(990,135,400,175,'Mux upstream MAIN port',('TCA9548A-compatible, address 0x70','One MAIN connection from the Pi','Channels isolate equal I2C addresses','Never connect two Pi buses together'),True)
d.line([(910,220),(990,220)])
d.text(45,365,'A. MOTION PI — downstream Qwiic branches (each carries 3.3 V, GND, SDA, SCL)',21)
d.box(45,400,320,220,'Motion mux 0x70',('CH0 → left hand','CH3 → forehead','CH4 → right hand','CH5 → right temple'),True)
for i,(title,lines) in enumerate([
 ('CH0 · LH · LSM6DS3',('6-axis accel + gyro','I2C 0x6A')),
 ('CH3 · HF · LSM6DS3',('6-axis accel + gyro','I2C 0x6A')),
 ('CH4 · RH · BNO055',('IMUPLUS mode 0x08','I2C 0x28')),
 ('CH5 · HS · MSA311',('3-axis accelerometer only','I2C 0x62'))]):
 x=430+(i%2)*490;y=400+(i//2)*155
 d.box(x,y,455,130,title,lines,True)
 # separate channel routes; label each branch explicitly
 if i%2 == 0:
  d.line([(365,440+i*45),(390+i*8,440+i*45),(390+i*8,y+65),(x,y+65)],arrow=False)
 else:
  route_y=y-18
  d.line([(365,440+i*45),(380+i*5,440+i*45),(380+i*5,route_y),(x+200,route_y),(x+200,y)],arrow=False)
d.text(45,745,'B. UTENSIL PI — a separate Pi and mux; same upstream wiring reference',21)
d.box(45,775,320,195,'Utensil mux 0x70',('CH0: chopsticks','CH1: knife; CH5: spatula','CH6: salt; CH7: pepper'),True)
d.box(430,775,455,195,'4 × APDS9960',('CH0 / CH1 / CH5 / CH6','Each sensor address 0x39','One sensor per mux channel','Separate channels avoid address conflicts'),True)
d.box(920,775,470,195,'1 × VCNL4040',('CH7: black pepper station','Sensor address 0x60','One sensor per mux channel','Pi-to-Pi data travels over MQTT'),True)
d.line([(365,840),(430,840)],arrow=False);d.line([(365,920),(395,920),(395,1000),(1155,1000),(1155,970)],arrow=False)
d.text(45,1050,'No ADC, flex sensor or NFC reader is required by this archived implementation. Power off before rewiring.',17)
d.save('sensor-wiring')

d=Drawing('Interaction and recognition pipeline','Intentional head commands and hand-action evidence are processed separately.',h=1000)
d.box(45,130,410,145,'1 · Read valid sensor samples',('Target: 25 cycles/s; timestamp each read','Sequential I2C; no concurrent bus reader','Reject zeros, non-finite data and bad config'))
d.box(520,130,420,145,'2A · Head gesture segmentation',('HF gyro smoothing + signed axis patterns','confirm / next / undo; cooldown','HS is monitored, not a second direction vote'))
d.line([(455,190),(520,190)])
d.box(520,340,420,165,'2B · Hand action-specific rules',('LH + RH valid, aligned within 60 ms','~2 s window; RMS, periodicity, axis energy','chop / stir / twist + discrete flip events','Unknown remains unknown'))
d.line([(455,235),(485,235),(485,420),(520,420)])
d.box(45,340,410,165,'Fault and recovery path',('Clear incomplete motion windows','Wait 0.5 → 1 → 2 → 5 seconds','Reconfigure readable invalid state','Require 5 valid samples before reuse'))
d.line([(245,275),(245,340)]);d.line([(45,420),(22,420),(22,200),(45,200)])
d.box(1010,230,385,190,'3 · Bridge and web adapter',('Head/hand events + utensil states','Filter stale or invalid messages','Map only matching action evidence','Apply active recipe / tool context'))
d.line([(940,200),(975,200),(975,280),(1010,280)]);d.line([(940,420),(975,420),(975,370),(1010,370)])
d.box(520,580,875,125,'4 · Tool is picked up → action feedback → return tool',('Utensil pickup / return belongs inside the step. Manual overrides remain visible.','Movement does not certify ingredient quantity, food doneness or safe tool handling.'))
d.line([(1200,420),(1200,580)])
d.box(45,580,410,125,'User intent remains explicit',('Forward nod: mark current action complete','Right nod: next, after completion/return','Left nod: undo or return'))
d.line([(455,640),(520,640)])
d.box(45,785,1350,125,'5 · Session memory and verification',('Recipe timeline, active-feedback time, pauses and confirmation events are stored locally in the browser.','Human-test videos and feedback must document what was sensed and what was manually assisted.'))
d.line([(960,705),(960,785)])
d.save('interaction-pipeline')
print('Wrote three SVG diagrams to',OUT)
