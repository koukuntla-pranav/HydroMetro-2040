// Approximate WGS84 locality/station positions for exploratory planning, not surveyed points.
const stations = Object.fromEntries(`Miyapur|17.4967|78.3614
JNTU|17.4987|78.3886
KPHB Colony|17.4948|78.4017
Kukatpally|17.4850|78.4115
Balanagar|17.4763|78.4211
Moosapet|17.4718|78.4260
Bharat Nagar|17.4644|78.4309
Erragadda|17.4570|78.4334
ESI Hospital|17.4486|78.4381
SR Nagar|17.4445|78.4452
Ameerpet|17.4357|78.4482
Punjagutta|17.4270|78.4510
Irrum Manzil|17.4200|78.4555
Khairatabad|17.4117|78.4604
Lakdikapul|17.4029|78.4641
Assembly|17.3956|78.4702
Nampally|17.3897|78.4716
Gandhi Bhavan|17.3839|78.4740
Osmania Medical College|17.3820|78.4810
MGBS|17.3790|78.4867
Malakpet|17.3772|78.4932
New Market|17.3742|78.5048
Musarambagh|17.3712|78.5119
Dilsukhnagar|17.3684|78.5248
Chaitanyapuri|17.3673|78.5357
Victoria Memorial|17.3617|78.5437
LB Nagar|17.3489|78.5478
Raidurg / IKEA|17.4426|78.3795
HITEC City / Cyber Towers|17.4500|78.3835
Durgam Cheruvu|17.4424|78.3907
Madhapur|17.4376|78.4028
Peddamma Gudi|17.4304|78.4105
Jubilee Hills Check Post|17.4285|78.4192
Road No. 5 Jubilee Hills|17.4303|78.4283
Yusufguda|17.4359|78.4352
Madhura Nagar|17.4376|78.4430
Begumpet|17.4383|78.4577
Prakash Nagar|17.4448|78.4655
Rasoolpura|17.4436|78.4764
Paradise|17.4433|78.4868
Parade Ground|17.4447|78.4983
Secunderabad East|17.4327|78.5031
Mettuguda|17.4350|78.5196
Tarnaka|17.4282|78.5383
Habsiguda|17.4219|78.5428
NGRI|17.4192|78.5561
Stadium|17.4077|78.5595
Uppal|17.4015|78.5601
Nagole|17.3908|78.5587
JBS|17.4539|78.4987
Secunderabad West|17.4322|78.4990
Gandhi Hospital|17.4230|78.5034
Musheerabad|17.4149|78.4987
RTC X Roads|17.4076|78.4965
Chikkadpally|17.4002|78.4915
Narayanaguda|17.3943|78.4902
Sultan Bazaar|17.3827|78.4828
Allwyn Junction|17.4939|78.3470
Chandanagar|17.4944|78.3297
BHEL|17.4980|78.3020
Beeramguda|17.5090|78.2995
Patancheru|17.5310|78.2646
Vanasthalipuram|17.3377|78.5744
Hayat Nagar|17.3282|78.6080
Lingampally Bus Station|17.4887|78.3151
Lingampally Railway|17.4839|78.3174
Gulmohar Park|17.4754|78.3159
Nallagandla|17.4646|78.3079
HCU Main Gate|17.4589|78.3354
Masjid Banda|17.4623|78.3456
Gachibowli Stadium|17.4527|78.3454
IIIT Junction|17.4450|78.3522
Indira Nagar|17.4434|78.3609
Gachibowli Junction|17.4383|78.3656
Telecom Nagar|17.4356|78.3717
Biodiversity|17.4316|78.3775
Khajaguda|17.4238|78.3810
Shaikpet Darga|17.4154|78.3950
Tolichowki|17.3996|78.4141
Rethibowli|17.3964|78.4251
Mehdipatnam|17.3955|78.4377
NMDC|17.4027|78.4482
Masab Tank|17.4052|78.4527
AC Guards|17.4040|78.4593
Hafeezpet MMTS|17.4845|78.3630
Kothaguda / Sarath City|17.4567|78.3657
Kondapur|17.4690|78.3590
Botanical Garden|17.4574|78.3560
DLF Cyber City|17.4479|78.3509
ISB / Infosys|17.4326|78.3416
Wipro Junction|17.4211|78.3433
Amazon / WaveRock|17.4174|78.3465
Google Campus|17.4230|78.3484
Financial District|17.4145|78.3530
Kokapet Neopolis|17.4100|78.3280
Bachupally|17.5427|78.3874
Nizampet|17.5186|78.3904
Malaysian Township|17.4780|78.3899
HITEC City MMTS|17.4654|78.3868
Mindspace|17.4462|78.3793
Niloufer / Skyview|17.4367|78.3774
Galaxy / Knowledge City|17.4324|78.3844
T-Hub / T-Works|17.4295|78.3871
Nanakramguda|17.4142|78.3612
Salar Jung Museum|17.3718|78.4802
Charminar|17.3616|78.4747
Shalibanda|17.3529|78.4730
Falaknuma|17.3319|78.4735
Chandrayangutta|17.3155|78.4749
Karmanghat|17.3428|78.5270
Owaisi Hospital|17.3386|78.5088
DRDO|17.3294|78.4950
Mailardevpally|17.3170|78.4470
New High Court site|17.3005|78.4085
Kismatpur / TSPA|17.3455|78.3915
Himayat Sagar|17.3294|78.3673
Shamshabad|17.2600|78.3933
RGIA Airport|17.2403|78.4294
Bowenpally|17.4732|78.4844
Suchitra|17.5035|78.4755
Kompally|17.5419|78.4856
Medchal|17.6290|78.4813
Tirumalagiri|17.4775|78.5096
Alwal|17.5015|78.5110
Hakimpet|17.5505|78.5333
Shamirpet|17.5944|78.5749
Malkajgiri|17.4504|78.5354
Moula Ali|17.4657|78.5550
AS Rao Nagar|17.4789|78.5613
ECIL|17.4718|78.5748
Cherlapally Industrial Area|17.4744|78.6075
Charlapalli Railway|17.4557|78.6121
Chengicherla|17.4349|78.6142
Boduppal|17.4144|78.5910
Basheerbagh|17.4009|78.4801
Himayatnagar|17.4070|78.4855
Kacheguda Railway|17.3896|78.4999
Amberpet|17.3933|78.5154
Ramanthapur|17.3957|78.5419
Jeedimetla|17.5194|78.4477
Aramghar|17.3220|78.4330
Rajendranagar|17.3247|78.4042
Attapur|17.3645|78.4210
Narsingi|17.3836|78.3554
Ameenpur|17.5195|78.3298
Banjara Hills|17.4149|78.4382
Jubilee Hills|17.4331|78.4137
Narapally|17.4321|78.6365
Pocharam|17.4478|78.6625
Ghatkesar|17.4496|78.6848
Isnapur|17.5432|78.2232
Sangareddy|17.6142|78.0854
Kollur|17.4657|78.2547
Tellapur|17.4590|78.2885
Maheshwaram|17.1297|78.4361
Future City|17.1060|78.5590
Pedda Amberpet|17.3221|78.6538`.split('\n').map(s=>{const[n,lat,lon]=s.split('|');return [n,{name:n,lat:+lat,lon:+lon}]}));
const phases=[
{id:0,name:'Phase I',desc:'Existing network'},
{id:1,name:'Phase II-A',desc:'Citywide backbone'},
{id:2,name:'Phase II-B',desc:'West airport + northern suburbs'},
{id:3,name:'Phase III-A',desc:'IT corridor decongestion'},
{id:4,name:'Phase III-B',desc:'Old City + railway + orbitals'},
{id:5,name:'Phase IV',desc:'East airport + future growth'}
];
const mk=(id,name,color,phase,desc,s)=>({id,name,color,phase,desc,stops:s.split('|')});
const routes=[
mk('red','Red Line','#f36b72',0,'Miyapur – LB Nagar','Miyapur|JNTU|KPHB Colony|Kukatpally|Balanagar|Moosapet|Bharat Nagar|Erragadda|ESI Hospital|SR Nagar|Ameerpet|Punjagutta|Irrum Manzil|Khairatabad|Lakdikapul|Assembly|Nampally|Gandhi Bhavan|Osmania Medical College|MGBS|Malakpet|New Market|Musarambagh|Dilsukhnagar|Chaitanyapuri|Victoria Memorial|LB Nagar'),
mk('blue','Blue Line','#5aa5fa',0,'Raidurg – Nagole','Raidurg / IKEA|HITEC City / Cyber Towers|Durgam Cheruvu|Madhapur|Peddamma Gudi|Jubilee Hills Check Post|Road No. 5 Jubilee Hills|Yusufguda|Madhura Nagar|Ameerpet|Begumpet|Prakash Nagar|Rasoolpura|Paradise|Parade Ground|Secunderabad East|Mettuguda|Tarnaka|Habsiguda|NGRI|Stadium|Uppal|Nagole'),
mk('green','Green Line','#55d18a',0,'JBS – MGBS','JBS|Parade Ground|Secunderabad West|Gandhi Hospital|Musheerabad|RTC X Roads|Chikkadpally|Narayanaguda|Sultan Bazaar|MGBS'),
mk('redwest','Red · West extension','#f36b72',1,'Miyapur – Patancheru','Miyapur|Allwyn Junction|Chandanagar|BHEL|Beeramguda|Patancheru'),
mk('redeast','Red · East extension','#f36b72',1,'LB Nagar – Hayat Nagar','LB Nagar|Vanasthalipuram|Hayat Nagar'),
mk('purple','Purple Line','#b996ff',1,'BHEL – Lingampally – Lakdikapul','BHEL|Lingampally Bus Station|Lingampally Railway|Gulmohar Park|Nallagandla|HCU Main Gate|Masjid Banda|Gachibowli Stadium|IIIT Junction|Indira Nagar|Gachibowli Junction|Telecom Nagar|Biodiversity|Khajaguda|Shaikpet Darga|Tolichowki|Rethibowli|Mehdipatnam|NMDC|Masab Tank|AC Guards|Lakdikapul'),
mk('blueext','Blue · Eastern link','#5aa5fa',1,'Nagole – LB Nagar','Nagole|LB Nagar'),
mk('airport','West Airport Express','#faac5a',2,'Raidurg – Gachibowli – RGIA','Raidurg / IKEA|Biodiversity|Gachibowli Junction|Nanakramguda|Financial District|Kismatpur / TSPA|Himayat Sagar|Shamshabad|RGIA Airport'),
mk('cyan','Cyan Line','#58d3ec',2,'JBS – Medchal','JBS|Bowenpally|Suchitra|Kompally|Medchal'),
mk('yellow','Yellow Line','#e8d368',2,'JBS – Shamirpet','JBS|Tirumalagiri|Alwal|Hakimpet|Shamirpet'),
mk('pink','Pink Line','#ff83bd',3,'Bachupally – Financial District','Bachupally|Nizampet|JNTU|Malaysian Township|HITEC City MMTS|HITEC City / Cyber Towers|Mindspace|Raidurg / IKEA|Niloufer / Skyview|Galaxy / Knowledge City|T-Hub / T-Works|Biodiversity|Nanakramguda|Financial District'),
mk('teal','Teal Line','#35d6bb',3,'Miyapur – Kokapet','Miyapur|Allwyn Junction|Hafeezpet MMTS|Kondapur|Kothaguda / Sarath City|Botanical Garden|DLF Cyber City|IIIT Junction|ISB / Infosys|Google Campus|Wipro Junction|Amazon / WaveRock|Financial District|Kokapet Neopolis'),
mk('gold','Gold · IT local connector','#f5c84e',3,'Sarath City – Biodiversity (optional)','Kothaguda / Sarath City|Botanical Garden|HITEC City / Cyber Towers|Mindspace|Raidurg / IKEA|Niloufer / Skyview|Galaxy / Knowledge City|T-Hub / T-Works|Biodiversity'),
mk('greenext','Green · Old City','#55d18a',4,'MGBS – Chandrayangutta','MGBS|Salar Jung Museum|Charminar|Shalibanda|Falaknuma|Chandrayangutta'),
mk('brown','Brown Line','#ce996d',4,'Secunderabad – Charlapalli – Uppal','Secunderabad East|Mettuguda|Malkajgiri|Moula Ali|AS Rao Nagar|ECIL|Cherlapally Industrial Area|Charlapalli Railway|Chengicherla|Boduppal|Uppal'),
mk('silver','Silver Line','#c6d0dc',4,'Lakdikapul – Kacheguda – Uppal','Lakdikapul|Basheerbagh|Himayatnagar|Narayanaguda|Kacheguda Railway|Amberpet|Ramanthapur|Uppal'),
mk('north','Northern orbital','#a8cc61',4,'Kompally – JNTU','Kompally|Suchitra|Jeedimetla|Balanagar|Kukatpally|JNTU'),
mk('south','Southern orbital','#d8a5ed',4,'Chandrayangutta – Financial District','Chandrayangutta|Aramghar|Rajendranagar|Attapur|Narsingi|Financial District'),
mk('nw','Northwest orbital','#e39a82',4,'Patancheru – JNTU','Patancheru|Beeramguda|Ameenpur|Bachupally|JNTU'),
mk('central','Central-west connector','#9cbbff',4,'Mehdipatnam – Madhapur','Mehdipatnam|Banjara Hills|Jubilee Hills|Madhapur'),
mk('eastairport','East Airport Line','#e98a61',5,'Nagole – Chandrayangutta – RGIA','Nagole|LB Nagar|Karmanghat|Owaisi Hospital|DRDO|Chandrayangutta|Mailardevpally|Aramghar|New High Court site|Shamshabad|RGIA Airport'),
mk('futureeast','Eastern growth','#b3a77e',5,'Uppal – Ghatkesar','Uppal|Boduppal|Narapally|Pocharam|Ghatkesar'),
mk('futurewest','Western growth','#6ab7a4',5,'Patancheru – Sangareddy','Patancheru|Isnapur|Sangareddy'),
mk('futurekok','West residential','#d38fbc',5,'Kokapet – Tellapur','Kokapet Neopolis|Kollur|Tellapur|Nallagandla'),
mk('futuresouth','Future City','#f2a87e',5,'Airport – Future City','RGIA Airport|Maheshwaram|Future City'),
mk('futurehayat','Southeast extension','#d0b964',5,'Hayat Nagar – Pedda Amberpet','Hayat Nagar|Pedda Amberpet')
];
// Extra reconstructed government alignment. Not part of the 26 v0.2 corridor packages.
routes.push({...mk('bluekok','Blue · Govt Kokapet extension','#5aa5fa',1,'Raidurg – Kokapet (2024/26 reconstruction)','Raidurg / IKEA|Biodiversity|Khajaguda|Nanakramguda|Wipro Junction|Financial District|Kokapet Neopolis'),referenceOnly:true});
const originalPurple='BHEL|Chandanagar|Allwyn Junction|Hafeezpet MMTS|Kondapur|Kothaguda / Sarath City|Gachibowli Junction|Telecom Nagar|Biodiversity|Khajaguda|Shaikpet Darga|Tolichowki|Rethibowli|Mehdipatnam|NMDC|Masab Tank|AC Guards|Lakdikapul'.split('|');
const hubs=new Set(['Lingampally Railway','HITEC City MMTS','Hafeezpet MMTS','Kacheguda Railway','Charlapalli Railway','Secunderabad East','Nampally','Begumpet','Falaknuma','MGBS','JBS','RGIA Airport']);
const origins=[['Patancheru',9],['BHEL',6],['Lingampally Railway',6],['Nallagandla',8],['Miyapur',9],['Allwyn Junction',5],['Hafeezpet MMTS',5],['Bachupally',8],['Nizampet',8],['JNTU',10],['Kukatpally',10],['Kompally',7],['Medchal',4],['Shamirpet',3],['ECIL',6],['Charlapalli Railway',4],['Malkajgiri',5],['Secunderabad East',7],['Uppal',7],['LB Nagar',8],['Hayat Nagar',5],['Kacheguda Railway',4],['Chandrayangutta',6],['Attapur',6],['Mehdipatnam',8],['Kokapet Neopolis',6],['Narsingi',5],['Tellapur',6],['Kollur',4],['Ghatkesar',4]];
const destinations=[['HITEC City / Cyber Towers',17],['Mindspace',12],['Raidurg / IKEA',10],['Niloufer / Skyview',5],['Galaxy / Knowledge City',10],['T-Hub / T-Works',6],['Biodiversity',7],['Kothaguda / Sarath City',9],['DLF Cyber City',10],['IIIT Junction',5],['Google Campus',7],['Wipro Junction',8],['Amazon / WaveRock',10],['Financial District',17],['RGIA Airport',4],['Secunderabad East',6],['Lakdikapul',8],['Kacheguda Railway',3],['Charlapalli Railway',3]];
const hotspots=[
{name:'Sarath City / Kothaguda',station:'Kothaguda / Sarath City',background:1600,capacity:2600,dest:['Kothaguda / Sarath City','DLF Cyber City','IIIT Junction','Google Campus','Wipro Junction','Amazon / WaveRock','Financial District'],region:'nw'},
{name:'IKEA / Raidurg',station:'Raidurg / IKEA',background:1900,capacity:3300,dest:['Raidurg / IKEA','Mindspace','Niloufer / Skyview','Galaxy / Knowledge City','T-Hub / T-Works'],region:'all'},
{name:'Niloufer / Skyview',station:'Niloufer / Skyview',background:1000,capacity:1900,dest:['Niloufer / Skyview','Galaxy / Knowledge City','T-Hub / T-Works'],region:'all'},
{name:'Galaxy Towers',station:'Galaxy / Knowledge City',background:1100,capacity:2100,dest:['Galaxy / Knowledge City','T-Hub / T-Works'],region:'all'},
{name:'Biodiversity',station:'Biodiversity',background:1900,capacity:3100,dest:['Biodiversity','Galaxy / Knowledge City','T-Hub / T-Works','Financial District','Amazon / WaveRock','Wipro Junction'],region:'east'},
{name:'JNTU Junction',station:'JNTU',background:1800,capacity:3000,dest:['HITEC City / Cyber Towers','Mindspace','Raidurg / IKEA','Galaxy / Knowledge City','Financial District'],region:'north'},
{name:'Gachibowli Junction',station:'Gachibowli Junction',background:1500,capacity:3000,dest:['Biodiversity','IIIT Junction','DLF Cyber City','Wipro Junction','Google Campus','Financial District'],region:'all'},
{name:'DLF / IIIT',station:'IIIT Junction',background:1000,capacity:2300,dest:['DLF Cyber City','IIIT Junction','Google Campus','Financial District'],region:'west'},
{name:'Wipro Junction',station:'Wipro Junction',background:1400,capacity:2700,dest:['Wipro Junction','Amazon / WaveRock','Google Campus','Financial District'],region:'all'},
{name:'Allwyn Junction',station:'Allwyn Junction',background:1700,capacity:3000,dest:['Kothaguda / Sarath City','DLF Cyber City','IIIT Junction','Financial District'],region:'west'}
];

// Conceptual structure segments; indices are derived from named station ranges, not surveyed portals.
const structureRules={
 purple:{tunnel:[['BHEL','Lingampally Railway'],['Gachibowli Junction','Lakdikapul']]},
 pink:{tunnel:[['JNTU','Financial District']]},
 teal:{tunnel:[['Kondapur','Financial District']]},
 gold:{tunnel:[['Kothaguda / Sarath City','Biodiversity']]},
 airport:{tunnel:[['Shamshabad','RGIA Airport']]},
 eastairport:{tunnel:[['Owaisi Hospital','Chandrayangutta'],['Shamshabad','RGIA Airport']],review:[['Chandrayangutta','Aramghar']]},
 greenext:{tunnel:[['MGBS','Shalibanda']]},
 silver:{tunnel:[['Lakdikapul','Amberpet']]},
 brown:{review:[['Cherlapally Industrial Area','Chengicherla'],['Secunderabad East','Malkajgiri']]},
 cyan:{review:[['JBS','Bowenpally']]},
 yellow:{review:[['JBS','Tirumalagiri']]},
 south:{review:[['Rajendranagar','Narsingi']]},
 central:{tunnel:[['Mehdipatnam','Madhapur']]},
 futuresouth:{atgrade:[['Maheshwaram','Future City']],review:[['RGIA Airport','Maheshwaram']]},
 futurekok:{review:[['Kokapet Neopolis','Kollur']]}
};
function segmentStructure(r,i){
 const rules=r.id==='purple'&&r.stops.includes('Hafeezpet MMTS')?{tunnel:[['Kothaguda / Sarath City','Lakdikapul']]}:structureRules[r.id];
 if(rules)for(const [kind,ranges] of Object.entries(rules))for(const [a,b] of ranges){let x=r.stops.indexOf(a),y=r.stops.indexOf(b);if(x>=0&&y>=0&&i>=Math.min(x,y)&&i<Math.max(x,y))return kind;}
 return 'elevated';
}
const structureColors={elevated:'#74c8ec',tunnel:'#ce9bfc',atgrade:'#78d494',review:'#f3ba65'};
const structureNames={elevated:'Elevated candidate',tunnel:'Underground study candidate',atgrade:'Protected at-grade candidate',review:'Detailed structure study'};
const structureNotes=[
 ['Red & Blue extensions','Elevated first','Existing wide highway corridors; inspect flyovers, interchange approaches and available median.'],
 ['Purple (our alignment)','Mixed: BHEL–Lingampally tunnel study; elevated HCU belt; Gachibowli–Lakdikapul tunnel study','Avoid rail/road conflicts at Lingampally and investigate continuous tunnel in dense Gachibowli, Tolichowki, Mehdipatnam and central city.'],
 ['Green Old City extension (III-B)','Mixed: MGBS–Shalibanda tunnel study; elevated beyond if viable','Dense heritage streets: construction impact, station access and archaeological survey.'],
 ['West Airport Express (II-B)','Elevated / protected reserve first; underground terminal approach study','Airport clearances, ORR bridge/interchange geometry and terminal access need special review.'],
 ['East Airport Line (IV)','Elevated where viable; tunnel study around dense southern junctions and terminal; structure review near Aramghar','Separate urban service; heritage, utilities, interchange crossings and terminal integration require feasibility checks.'],
 ['Cyan & Yellow','Elevated where arterial reservation exists; JBS approach review','Begumpet aviation restrictions, defence land and curves may require alternative structures.'],
 ['Pink','Elevated Bachupally–JNTU; underground study JNTU–Financial District','High-density KPHB, HITEC, IKEA, Galaxy, Biodiversity and overlapping flyovers.'],
 ['Teal','Elevated Miyapur–Hafeezpet where feasible; tunnel study Kondapur–Financial District','Avoid pillars around Sarath City, DLF, IIIT and Wipro; study portal towards Kokapet.'],
 ['Gold','Underground study only if demand supports full metro','Test dedicated feeder / shuttle first; high overlap with Pink and Blue.'],
 ['Silver','Tunnel Lakdikapul–Amberpet; elevated east if feasible','Kacheguda railway/heritage constraints, central dense neighborhoods and Musi crossings.'],
 ['Brown','Elevated candidate; structure review near railway terminals','Avoid railway and industrial road conflicts; verify Charlapalli terminal integration.'],
 ['Orbitals / Phase IV','Elevated on broad suburban arterials; selective tunnel or protected at-grade','Study the central-west connector underground; test protected Future City reserve and lake/ORR crossings.']
];
