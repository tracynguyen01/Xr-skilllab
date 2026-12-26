// Warehouse Safety lesson data and scoring.
// Six connected stages. Score stays out of 100 and scales with hazard count.

export const stages = [
  {
    id: 'receiving',
    n: 1,
    title: 'Receiving',
    short: 'Receiving',
    summary: 'Goods arrive and are checked against delivery information.',
    next: 'inspection',
    prev: null,
  },
  {
    id: 'inspection',
    n: 2,
    title: 'Inspection and check-in',
    short: 'Inspection',
    summary: 'Loads and packaging are checked before entering storage.',
    next: 'storage',
    prev: 'receiving',
  },
  {
    id: 'storage',
    n: 3,
    title: 'Put-away and storage',
    short: 'Storage',
    summary: 'Goods are moved into designated storage locations.',
    next: 'picking',
    prev: 'inspection',
  },
  {
    id: 'picking',
    n: 4,
    title: 'Picking',
    short: 'Picking',
    summary: 'Items are retrieved to fulfil an order.',
    next: 'packing',
    prev: 'storage',
  },
  {
    id: 'packing',
    n: 5,
    title: 'Packing and consolidation',
    short: 'Packing',
    summary: 'Items are checked, packed, and prepared for dispatch.',
    next: 'dispatch',
    prev: 'picking',
  },
  {
    id: 'dispatch',
    n: 6,
    title: 'Dispatch',
    short: 'Dispatch',
    summary: 'Orders are staged, loaded, and sent to their destination.',
    next: null,
    prev: 'packing',
  },
]

export const hazards = [
  {
    id: 'chocks',
    stage: 'receiving',
    title: 'Unchocked inbound trailer',
    context: 'An inbound trailer sits at the receiving dock with no wheel chocks in place.',
    options: [
      { text: 'Start unloading. The trailer looks settled against the dock.', ok: false, fb: 'An unchocked trailer can creep or pull away while people and loads are on the plate. Settle it before anyone boards.' },
      { text: 'Keep people off the trailer, fit wheel chocks, and confirm the dock lock before unloading.', ok: true, fb: 'Chocks and a confirmed dock lock stop unexpected trailer movement during receiving.' },
      { text: 'Ask the driver to hold the brakes while the first pallet comes off.', ok: false, fb: 'A person holding brakes is not a reliable control. Use the site trailer-restraint procedure.' },
    ],
  },
  {
    id: 'reverse',
    stage: 'receiving',
    title: 'Person behind a reversing truck',
    context: 'A yard worker is walking behind an inbound truck that is reversing onto the dock.',
    options: [
      { text: 'Wave them through quickly so the truck can finish reversing.', ok: false, fb: 'A reversing truck has a large blind zone. Waving is not a safe crossing control.' },
      { text: 'Stop the movement, keep people out of the reverse path, and use the marked pedestrian route.', ok: true, fb: 'Separating people from reversing vehicles is the core receiving-yard control.' },
      { text: 'Stand beside the trailer and shout directions to the driver.', ok: false, fb: 'Standing in the swing or reverse path puts you in the hazard. Direct from a safe marked position only if that is the site method.' },
    ],
  },
  {
    id: 'damage',
    stage: 'inspection',
    title: 'Damaged inbound load waved through',
    context: 'A crushed carton with a split seam is sitting on the inspection bench, still tagged for put-away.',
    options: [
      { text: 'Send it to storage. The goods inside might still be fine.', ok: false, fb: 'Damaged packaging can hide product damage, contamination, or an unstable load. Check-in exists to catch that.' },
      { text: 'Quarantine the load, record the damage, and hold it until inspection is complete.', ok: true, fb: 'Holding damaged goods keeps a suspect load out of storage and picking until it is checked.' },
      { text: 'Tape the seam and put the original check-in label back on.', ok: false, fb: 'Cosmetic repair without a recorded inspection can send a failed load into the live process.' },
    ],
  },
  {
    id: 'scanner',
    stage: 'inspection',
    title: 'Scanner left in the walkway',
    context: 'A handheld scanner and its cradle cable lie across the inspection walkway.',
    options: [
      { text: 'Step over the cable. People can see it.', ok: false, fb: 'A cable or device in a walkway is a trip hazard, especially when people carry goods.' },
      { text: 'Move the scanner back to the station, clear the walkway, and report a damaged cable if needed.', ok: true, fb: 'Inspection tools belong at the station. A clear walkway protects everyone using the check-in area.' },
      { text: 'Kick the cable against the bench so the aisle looks clear.', ok: false, fb: 'Hiding the trip hazard does not remove it and can damage the equipment.' },
    ],
  },
  {
    id: 'rack',
    stage: 'storage',
    title: 'Unstable Pallet Load',
    context: 'Cartons on an upper rack level are leaning and overhanging the beam.',
    options: [
      { text: 'Push the leaning boxes back into place by hand.', ok: false, fb: 'Disturbing an unstable load can bring it down on you. Correcting it needs the right equipment and people.' },
      { text: 'Keep people clear of the area and report it so it can be safely restacked.', ok: true, fb: 'Restricting access removes exposure to falling objects while trained staff correct the load.' },
      { text: "Leave it. It's been like that all morning.", ok: false, fb: "A load that hasn't fallen yet is still a falling-object hazard. Time doesn't make it safer." },
    ],
  },
  {
    id: 'aisle',
    stage: 'storage',
    title: 'Pallet blocking a storage aisle',
    context: 'A loaded pallet sits in the storage aisle, narrowing the forklift and pedestrian route.',
    options: [
      { text: 'Squeeze past it. There is still a gap.', ok: false, fb: 'A narrowed aisle increases collision and crush risk for both vehicles and people.' },
      { text: 'Stop using the blocked aisle, keep people clear, and have the pallet moved to a marked location.', ok: true, fb: 'Storage aisles must stay clear so put-away and retrieval can happen without improvised paths.' },
      { text: 'Leave it until the end of the shift when the aisle is quieter.', ok: false, fb: 'The blockage remains a hazard for anyone who needs the aisle before then.' },
    ],
  },
  {
    id: 'forklift',
    stage: 'picking',
    title: 'Forklift–Pedestrian Conflict',
    context: 'A forklift is reversing across the walkway where there is no barrier or marked crossing.',
    options: [
      { text: 'Cross quickly while the forklift is reversing away.', ok: false, fb: "Reversing forklifts have limited visibility and can change direction. Never cross a moving vehicle's path." },
      { text: 'Wait, use the designated crossing point and confirm the driver has seen you.', ok: true, fb: 'Separating people from vehicles, and making eye contact before crossing, is a core traffic-management control.' },
      { text: 'Wave at the driver and walk behind the forklift.', ok: false, fb: "A wave isn't confirmation, and walking behind a vehicle puts you in its blind spot and reversing path." },
    ],
  },
  {
    id: 'climb',
    stage: 'picking',
    title: 'Climbing a rack to pick',
    context: 'A picker is climbing the rack uprights to reach a carton on an upper level.',
    options: [
      { text: 'Let them finish. It is only one carton.', ok: false, fb: 'Racks are not ladders. Climbing them risks a fall and can destabilise stored loads.' },
      { text: 'Stop the climb, keep people clear, and use the approved picking equipment for that level.', ok: true, fb: 'Upper-level picks need the right access equipment, not an improvised climb.' },
      { text: 'Hold the rack steady while they reach the carton.', ok: false, fb: 'Holding the rack does not make climbing safe and puts a second person under the pick.' },
    ],
  },
  {
    id: 'spill',
    stage: 'packing',
    title: 'Liquid Spill on Walkway',
    context: 'A glossy liquid pool spreads across the edge of the packing walkway.',
    options: [
      { text: 'Walk around it carefully and carry on.', ok: false, fb: 'Others may not see it. An unmanaged spill on a walkway is a common cause of slips and falls.' },
      { text: 'Cordon it off with a wet-floor sign and report it for clean-up under the spill procedure.', ok: true, fb: 'Warning others immediately and using the approved clean-up process controls the risk, especially if the substance is unknown.' },
      { text: 'Throw some cardboard over it to soak it up.', ok: false, fb: 'This hides the hazard, may not absorb it, and the substance could be harmful to handle.' },
    ],
  },
  {
    id: 'conveyor',
    stage: 'packing',
    title: 'Hands in a moving conveyor',
    context: 'A packer is reaching into a running conveyor to free a jammed carton.',
    options: [
      { text: 'Help pull the carton while the belt is still moving.', ok: false, fb: 'A moving conveyor can trap hands, clothing, or tools. Never clear a jam on a live belt.' },
      { text: 'Stop the conveyor, isolate it if required, then clear the jam with the approved method.', ok: true, fb: 'Stopping and isolating the conveyor removes the pinch and entanglement hazard before anyone reaches in.' },
      { text: 'Slow the belt from the panel and keep packing around the jam.', ok: false, fb: 'A slower belt is still a moving machine. The jam stays until the conveyor is stopped and made safe.' },
    ],
  },
  {
    id: 'exit',
    stage: 'dispatch',
    title: 'Blocked Emergency Exit',
    context: 'Cartons are stacked in front of a marked emergency exit door.',
    options: [
      { text: 'Step around the boxes. The exit is still technically reachable.', ok: false, fb: 'In an emergency people move quickly and in numbers. A partly blocked exit slows everyone down and can trap people.' },
      { text: 'Report the obstruction and have the route cleared under site procedure.', ok: true, fb: 'Exit routes must stay clear at all times. Reporting it gets the obstruction removed safely and properly.' },
      { text: 'Lock the exit door until the boxes are moved.', ok: false, fb: 'Locking an emergency exit removes an escape route entirely and creates a far more serious hazard.' },
    ],
  },
  {
    id: 'gap',
    stage: 'dispatch',
    title: 'Unsecured dock plate at dispatch',
    context: 'The outbound dock plate is only partly seated, leaving a gap at the trailer lip.',
    options: [
      { text: 'Drive the pallet jack slowly so the wheels bump over the gap.', ok: false, fb: 'A gap or unseated plate can drop a wheel, tip a load, or trap a foot during loading.' },
      { text: 'Stop loading, reseat and secure the dock plate, and confirm the trailer is restrained.', ok: true, fb: 'Dispatch loading needs a secure plate and a restrained trailer before anyone crosses the threshold.' },
      { text: 'Lay a loose board over the gap and keep loading.', ok: false, fb: 'A loose board can shift under a load. Use the dock equipment as designed.' },
    ],
  },
]

export const decoys = {
  inboundTruck: { title: 'Inbound delivery truck', context: 'A delivery truck at the receiving dock.' },
  inboundDock: { title: 'Receiving dock', context: 'The inbound loading dock and leveller.' },
  palletJack: { title: 'Pallet jack', context: 'A manual pallet jack used to unload inbound pallets.' },
  inspectBench: { title: 'Inspection bench', context: 'A bench where inbound goods are checked.' },
  checkinDesk: { title: 'Check-in desk', context: 'The desk used to match goods to delivery information.' },
  storageRack: { title: 'Storage racking', context: 'Pallet racking in the put-away aisles.' },
  storageForklift: { title: 'Put-away forklift', context: 'A forklift working the storage aisles.' },
  pickCart: { title: 'Order-picking cart', context: 'A cart used to collect picked items.' },
  picker: { title: 'Order picker', context: 'A worker retrieving items for an order.' },
  packBench: { title: 'Packing bench', context: 'A bench where orders are packed.' },
  packConveyor: { title: 'Packing conveyor', context: 'The conveyor that carries packed cartons toward consolidation.' },
  outboundDock: { title: 'Dispatch dock', context: 'The outbound loading dock.' },
  outboundTruck: { title: 'Outbound delivery vehicle', context: 'A truck waiting at the dispatch dock.' },
  staging: { title: 'Outbound staging', context: 'Packed orders staged for loading.' },
}

function eq(name, purpose, role, inputs, outputs, safety, relevance) {
  return { name, purpose, role, inputs, outputs, safety, relevance }
}

export const equipment = {
  chocks: eq(
    'Inbound trailer wheels',
    'The trailer wheels at the receiving dock in this illustration.',
    'Receiving cannot start safely until the trailer is restrained.',
    'Arriving trailer and driver paperwork.',
    'A restrained trailer ready for unloading.',
    'Unchocked trailers can move while people are on the dock plate.',
    'The trailer sits at the west receiving dock.',
  ),
  reverse: eq(
    'Receiving yard path',
    'The marked route beside the inbound dock in this teaching scene.',
    'People and reversing vehicles share the receiving yard.',
    'Arriving trucks and yard pedestrians.',
    'A clear reverse path and a separate walking route.',
    'Never walk behind a reversing vehicle.',
    'The path runs along the inbound dock face.',
  ),
  damage: eq(
    'Damaged inbound carton',
    'A crushed carton on the inspection bench in this illustration.',
    'Inspection decides whether goods may enter storage.',
    'Unloaded inbound goods.',
    'Accepted, quarantined, or rejected stock.',
    'Damaged packaging can hide unstable or contaminated goods.',
    'The carton sits on the inspection bench after receiving.',
  ),
  scanner: eq(
    'Inspection walkway',
    'The walkway through the check-in area in this teaching scene.',
    'Check-in tools and people share this aisle.',
    'Scanned labels and delivery records.',
    'Confirmed receipts passed to put-away.',
    'Cables and devices left in a walkway are trip hazards.',
    'The walkway runs past the inspection stations.',
  ),
  rack: eq(
    'Rack bay 05',
    'A storage bay on the right-hand racking row in this illustration.',
    'Put-away places goods into designated storage locations.',
    'Checked pallets from inspection.',
    'Stored loads ready for picking.',
    'Leaning or overhanging loads can fall into the aisle.',
    'This bay sits in the storage zone.',
  ),
  aisle: eq(
    'Storage aisle',
    'The aisle between pallet racks in this fictional warehouse.',
    'Put-away and retrieval both use this aisle.',
    'Forklifts, pallets, and pick traffic.',
    'A clear route to each storage bay.',
    'A blocked aisle forces unsafe passing.',
    'The aisle runs through the storage zone.',
  ),
  forklift: eq(
    'Picking-aisle forklift',
    'A forklift used to move loads in this fictional warehouse.',
    'Picking often shares space with vehicle traffic.',
    'Pick requests and stored pallets.',
    'Retrieved goods moved toward packing.',
    'Keep people and reversing forklifts separated.',
    'The forklift works the picking aisle beside the walkway.',
  ),
  climb: eq(
    'Picking rack face',
    'A rack face used for order picking in this illustration.',
    'Picking retrieves items to fulfil an order.',
    'Stored cartons and a pick list.',
    'Picked items sent to packing.',
    'Do not climb racking. Use approved access equipment.',
    'The rack face is in the picking zone.',
  ),
  spill: eq(
    'Packing walkway',
    'A painted walkway beside the packing benches in this teaching scene.',
    'Packed goods and people move through this aisle.',
    'Picked items arriving from the floor.',
    'Packed orders moving to consolidation.',
    'Spills on a walkway cause slips.',
    'The walkway runs along the packing benches.',
  ),
  conveyor: eq(
    'Packing conveyor',
    'A conveyor that carries cartons through packing in this illustration.',
    'Packing and consolidation prepare orders for dispatch.',
    'Picked items and empty cartons.',
    'Packed, labelled orders.',
    'Stop and isolate a conveyor before clearing a jam.',
    'The conveyor runs from the packing benches toward dispatch.',
  ),
  exit: eq(
    'Emergency exit',
    'A marked door on the warehouse wall in this illustration.',
    'Dispatch still needs a clear escape route.',
    'People leaving the floor in an emergency.',
    'A usable exit path.',
    'Exit routes must stay clear at all times.',
    'The exit door sits near the dispatch staging area.',
  ),
  gap: eq(
    'Dispatch dock plate',
    'The plate between the outbound dock and trailer in this teaching scene.',
    'Dispatch loads staged orders onto delivery vehicles.',
    'Packed orders from staging.',
    'Loaded vehicles ready to leave.',
    'An unseated plate or trailer gap can drop a wheel or load.',
    'The plate sits at the east dispatch dock.',
  ),
  inboundTruck: eq(
    'Inbound delivery truck',
    'A delivery truck at the receiving dock in this illustration.',
    'Receiving starts when goods arrive by vehicle.',
    'Supplier deliveries.',
    'Goods unloaded onto the receiving dock.',
    'Stay clear of reversing vehicles and trailer edges.',
    'The truck is backed onto the west dock.',
  ),
  inboundDock: eq(
    'Receiving dock',
    'The inbound dock door and leveller in this fictional warehouse.',
    'Receiving transfers goods from the vehicle into the building.',
    'Trailers and inbound pallets.',
    'Unloaded goods for inspection.',
    'Confirm restraints and keep the dock edge clear.',
    'The receiving dock is on the west wall.',
  ),
  palletJack: eq(
    'Pallet jack',
    'A manual pallet jack used to unload inbound pallets.',
    'Receiving uses this equipment to move pallets off the trailer.',
    'Inbound pallets.',
    'Pallets staged for inspection.',
    'Watch feet, slopes, and dock edges when moving a jack.',
    'The jack is parked beside the receiving dock.',
  ),
  inspectBench: eq(
    'Inspection bench',
    'A bench where inbound goods are checked in this illustration.',
    'Inspection and check-in confirm goods before storage.',
    'Unloaded inbound goods.',
    'Accepted stock released to put-away.',
    'Keep the bench and nearby walkway clear.',
    'The bench sits between receiving and storage.',
  ),
  checkinDesk: eq(
    'Check-in desk',
    'The desk used to match goods to delivery information.',
    'Check-in records what arrived and what was accepted.',
    'Delivery notes and scanned labels.',
    'A confirmed receipt for put-away.',
    'Do not leave devices or paperwork in the walkway.',
    'The desk faces the inspection stations.',
  ),
  storageRack: eq(
    'Storage racking',
    'Pallet racking in the put-away aisles of this teaching scene.',
    'Storage holds goods in designated locations.',
    'Checked pallets from inspection.',
    'Located stock for picking.',
    'Respect load signs and keep aisles clear.',
    'The racks occupy the centre of the warehouse.',
  ),
  storageForklift: eq(
    'Put-away forklift',
    'A forklift working the storage aisles in this illustration.',
    'Put-away uses this vehicle to place pallets into racks.',
    'Staged inbound pallets.',
    'Pallets stored in assigned bays.',
    'Pedestrians stay on the marked walkway.',
    'The forklift is in the storage aisle.',
  ),
  pickCart: eq(
    'Order-picking cart',
    'A cart used to collect picked items in this teaching scene.',
    'Picking gathers items for an order.',
    'Pick lists and stored goods.',
    'Totes or cartons sent to packing.',
    'Park carts clear of vehicle routes.',
    'The cart sits in the picking zone.',
  ),
  picker: eq(
    'Order picker',
    'A worker retrieving items for an order in this illustration.',
    'Picking is the retrieval step before packing.',
    'A pick list and stored stock.',
    'Picked items for consolidation.',
    'Use the marked crossing and approved access equipment.',
    'The picker works the retrieval aisle.',
  ),
  packBench: eq(
    'Packing bench',
    'A bench where orders are packed in this illustration.',
    'Packing checks, packs, and labels orders.',
    'Picked items and packing materials.',
    'Sealed cartons for consolidation.',
    'Keep benches clear and use tools as intended.',
    'The benches sit beside the packing conveyor.',
  ),
  packConveyor: eq(
    'Consolidation conveyor',
    'The conveyor that carries packed cartons toward consolidation.',
    'Packing and consolidation prepare orders for dispatch.',
    'Packed cartons.',
    'Orders grouped for outbound staging.',
    'Keep hands clear of a moving belt.',
    'The conveyor leads from packing toward dispatch.',
  ),
  outboundDock: eq(
    'Dispatch dock',
    'The outbound loading dock in this fictional warehouse.',
    'Dispatch loads staged orders onto vehicles.',
    'Packed orders from staging.',
    'Loaded outbound vehicles.',
    'Secure the plate and trailer before loading.',
    'The dispatch dock is on the east wall.',
  ),
  outboundTruck: eq(
    'Outbound delivery vehicle',
    'A truck waiting at the dispatch dock in this illustration.',
    'Dispatch sends orders to their destination.',
    'Staged outbound orders.',
    'A loaded vehicle leaving the site.',
    'Stay clear of the dock edge and reversing path.',
    'The vehicle is at the east dock.',
  ),
  staging: eq(
    'Outbound staging',
    'Packed orders staged for loading in this teaching scene.',
    'Dispatch holds completed orders until a vehicle is ready.',
    'Packed and labelled orders.',
    'Loads released to the outbound dock.',
    'Keep staging off exit routes and dock edges.',
    'Staging sits just inside the dispatch dock.',
  ),
}

// 2D hotspot positions are percentages of the current stage plan.
export const hotspots = [
  { id: 'inboundTruck', stage: 'receiving', l: 22, t: 28, label: 'Inbound delivery truck' },
  { id: 'inboundDock', stage: 'receiving', l: 48, t: 18, label: 'Receiving dock' },
  { id: 'chocks', stage: 'receiving', l: 30, t: 52, label: 'Inbound trailer wheels' },
  { id: 'reverse', stage: 'receiving', l: 62, t: 58, label: 'Receiving yard path' },
  { id: 'palletJack', stage: 'receiving', l: 74, t: 36, label: 'Pallet jack' },
  { id: 'inspectBench', stage: 'inspection', l: 28, t: 40, label: 'Inspection bench' },
  { id: 'damage', stage: 'inspection', l: 36, t: 34, label: 'Damaged inbound carton' },
  { id: 'checkinDesk', stage: 'inspection', l: 68, t: 30, label: 'Check-in desk' },
  { id: 'scanner', stage: 'inspection', l: 54, t: 62, label: 'Inspection walkway' },
  { id: 'storageRack', stage: 'storage', l: 30, t: 28, label: 'Storage racking' },
  { id: 'rack', stage: 'storage', l: 62, t: 26, label: 'Rack bay 05' },
  { id: 'aisle', stage: 'storage', l: 48, t: 58, label: 'Storage aisle' },
  { id: 'storageForklift', stage: 'storage', l: 72, t: 64, label: 'Put-away forklift' },
  { id: 'pickCart', stage: 'picking', l: 24, t: 46, label: 'Order-picking cart' },
  { id: 'picker', stage: 'picking', l: 40, t: 38, label: 'Order picker' },
  { id: 'climb', stage: 'picking', l: 58, t: 24, label: 'Picking rack face' },
  { id: 'forklift', stage: 'picking', l: 70, t: 60, label: 'Picking-aisle forklift' },
  { id: 'packBench', stage: 'packing', l: 26, t: 36, label: 'Packing bench' },
  { id: 'packConveyor', stage: 'packing', l: 52, t: 48, label: 'Consolidation conveyor' },
  { id: 'conveyor', stage: 'packing', l: 64, t: 42, label: 'Packing conveyor' },
  { id: 'spill', stage: 'packing', l: 44, t: 70, label: 'Packing walkway' },
  { id: 'staging', stage: 'dispatch', l: 28, t: 40, label: 'Outbound staging' },
  { id: 'outboundDock', stage: 'dispatch', l: 58, t: 22, label: 'Dispatch dock' },
  { id: 'outboundTruck', stage: 'dispatch', l: 78, t: 30, label: 'Outbound delivery vehicle' },
  { id: 'gap', stage: 'dispatch', l: 62, t: 48, label: 'Dispatch dock plate' },
  { id: 'exit', stage: 'dispatch', l: 18, t: 18, label: 'Emergency exit' },
]

export function hazardsInStage(stageId) {
  return hazards.filter((hazard) => hazard.stage === stageId)
}

export function rawScore(answers) {
  let found = 0
  let correct = 0
  for (const hazard of hazards) {
    const pick = answers?.[hazard.id]
    if (pick == null) continue
    found += 1
    if (hazard.options[pick]?.ok) correct += 1
  }
  return { found, correct, raw: found * 15 + correct * 10, maxRaw: hazards.length * 25 }
}

// 15 for finding a hazard, 10 for the preferred response, then scaled to 100.
export function score(answers) {
  const { raw, maxRaw } = rawScore(answers)
  if (!maxRaw) return 0
  return Math.round((raw / maxRaw) * 100)
}

export function scoreExplain() {
  const n = hazards.length
  return `Each hazard is worth 25 raw points: 15 for finding and assessing it, 10 more for choosing the best response. With ${n} hazards the raw total is scaled to a score out of 100. Time, hints and decoy inspections never change the score. The result is illustrative. It is not a certification and it does not show regulatory compliance.`
}

export function tip(ids) {
  if (ids.includes('chocks') || ids.includes('reverse')) return 'At receiving, check trailer restraints and keep people out of reversing paths.'
  if (ids.includes('damage') || ids.includes('scanner')) return 'At inspection, hold damaged goods and keep check-in tools out of the walkway.'
  if (ids.includes('rack') || ids.includes('aisle')) return 'In storage, look up for unstable loads and keep aisles clear.'
  if (ids.includes('forklift') || ids.includes('climb')) return 'When picking, separate people from forklifts and never climb the racking.'
  if (ids.includes('spill') || ids.includes('conveyor')) return 'At packing, treat spills and moving conveyors as stop-and-make-safe hazards.'
  if (ids.includes('exit') || ids.includes('gap')) return 'At dispatch, keep exits clear and secure the dock plate before loading.'
  return 'Walk the process in order, from receiving to dispatch, and scan each stage before you finish.'
}

export function coachForStage(stageId, answers) {
  const stage = stages.find((item) => item.id === stageId)
  const list = hazardsInStage(stageId)
  const missed = list.filter((hazard) => answers?.[hazard.id] == null || !hazard.options[answers[hazard.id]]?.ok)
  if (!stage) return ''
  if (!missed.length) return `${stage.title}: both stage hazards were handled in line with the scenario guidance.`
  return `${stage.title}: practise ${missed.map((hazard) => hazard.title).join(' and ')}.`
}

if (typeof window !== 'undefined') {
  window.LESSON = {
    stages,
    hazards,
    decoys,
    equipment,
    hotspots,
    accent: '#42DDC5',
    score,
    rawScore,
    scoreExplain,
    tip,
    hazardsInStage,
    coachForStage,
  }
  window.dispatchEvent(new Event('lesson-ready'))
}
