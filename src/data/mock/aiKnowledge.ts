import type { AssistantContext, AssistantEngineResult, AssistantTopic } from '../../types/assistant';

/**
 * Local mock intelligence base.
 *
 * Every entry produces a four-part answer (action, reasoning, benefit,
 * limitation) and personalises numbers using the household profile plus the
 * live demo AQI. No network call, no external AI API — this is the entire
 * "model", and all output is labelled as simulated.
 */
export interface KnowledgeEntry {
  id: string;
  topic: AssistantTopic;
  keywords: string[];
  /** Multi-word phrases weighted more heavily than single keywords. */
  phrases: string[];
  build: (ctx: AssistantContext) => AssistantEngineResult;
}

const pmComparison = (ctx: AssistantContext): string =>
  `${Math.round((ctx.pm25 / 40) * 10) / 10}x the WHO 24-hour guideline of 15 µg/m³`;

export const KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    id: 'winter-smog-basics',
    topic: 'winter-smog',
    keywords: ['smog', 'winter', 'aqi', 'pollution', 'haze', 'fog', 'polluted', 'air quality'],
    phrases: ['winter smog', 'why is the air', 'how bad is the air', 'air quality today'],
    build: (ctx) => ({
      topic: 'winter-smog',
      confidence: 0.92,
      text: `In ${ctx.location} the demo AQI is ${ctx.aqi}, which the CPCB scale classes as Poor. Winter smog here is a mixture of vehicle exhaust, biomass and stubble smoke, brick-kiln emissions and road dust, all pinned down by a shallow inversion layer that stops them dispersing.`,
      insight: {
        action: `Treat 06:00-10:00 and 19:00-23:00 as no-outdoor-exposure windows, and plan any open-air time for 13:00-16:00 when the boundary layer is highest.`,
        reasoning: `PM2.5 is currently ${ctx.pm25} µg/m³, ${pmComparison(ctx)}. Inversions are strongest after a cold, windless night and only weaken once the sun heats the ground enough to grow the mixing layer.`,
        benefit: `Shifting a 40-minute walk out of the dawn window cuts your inhaled particle dose by roughly 40-50% across the week, because the same activity in the afternoon happens at about half the concentration.`,
        limitation: `AQI is a modelled area average, not a reading from your street. Traffic corridors, construction sites and floor level can easily move your personal exposure 30-60% either way.`,
      },
      followUps: ['How should I protect my family?', 'When should I open the windows?'],
    }),
  },
  {
    id: 'family-protection',
    topic: 'family-protection',
    keywords: ['family', 'child', 'children', 'kids', 'elderly', 'parents', 'baby', 'asthma', 'protect', 'mask'],
    phrases: ['protect my family', 'children and elderly', 'keep my kids safe', 'asthma relief'],
    build: (ctx) => {
      const familyBits: string[] = [];
      if (ctx.childrenCount > 0) {
        familyBits.push(
          `${ctx.childrenCount} ${ctx.childrenCount === 1 ? 'child' : 'children'} (faster breathing per kilogram of body weight)`,
        );
      }
      if (ctx.elderlyCount > 0) {
        familyBits.push(`${ctx.elderlyCount} elderly ${ctx.elderlyCount === 1 ? 'member' : 'members'} (reduced lung reserve)`);
      }
      const householdNote =
        familyBits.length > 0
          ? `Your profile flags ${familyBits.join(' and ')}.`
          : 'Your profile lists no high-risk members, so the standard advice applies.';
      return {
        topic: 'family-protection',
        confidence: 0.9,
        text: `With the demo AQI at ${ctx.aqi}, the priority is to separate the family from the two worst exposure windows rather than to buy more gear. ${householdNote}`,
        insight: {
          action: `Fit N95 masks for anyone going outdoors between 07:00-10:00, keep the bedroom purifier running 30 minutes before sleep, and move homework and indoor play into the room with the highest air score.`,
          reasoning: `Children inhale proportionally more air and spend time near ground level where concentrations peak; elderly and asthmatic lungs clear particles less efficiently. At ${ctx.pm25} µg/m³ the dose over a 20-minute school run is comparable to smoking a cigarette in PM terms.`,
          benefit: `Consistent masking plus a filtered sleeping room is estimated to cut a household's daily inhaled particle load by 55-70% in this demo model, with the largest single gain coming from protecting the overnight 7-hour sleep window.`,
          limitation: `Masks only work when the seal is good — a beard, glasses or a loose nose wire can leak half the air around the filter. Children under about 6 should not wear N95s unsupervised.`,
        },
        followUps: ['Which room should be the clean-air room?', 'Is indoor air actually safer?'],
      };
    },
  },
  {
    id: 'indoor-pollution',
    topic: 'indoor-pollution',
    keywords: ['indoor', 'inside', 'home', 'kitchen', 'cooking', 'smoke', 'dust', 'incense', 'purifier', 'filter'],
    phrases: ['indoor air', 'inside the house', 'kitchen smoke', 'is indoor air'],
    build: (ctx) => ({
      topic: 'indoor-pollution',
      confidence: 0.89,
      text: `Indoor air is not automatically cleaner than outdoor air. With windows shut it usually sits 30-60% below ambient PM2.5, but cooking, incense and dusting can push a single room well above the ${ctx.pm25} µg/m³ you are seeing outside.`,
      insight: {
        action: ctx.hasAirPurifier
          ? `Run the purifier in whichever room the family spends the evening, start the kitchen extractor 60 seconds before lighting the stove, and damp-wipe rather than dry-dust.`
          : `Prioritise source control: cook with lids on, use the balcony exhaust fan, damp-wipe surfaces, and consider a box-fan-plus-M13-filter rig for one bedroom as a low-cost stopgap.`,
        reasoning: `The guardian model attributes 34% of indoor load to cooking combustion and 27% to outdoor infiltration. Removing a source is cheaper and more reliable than filtering air after the fact.`,
        benefit: `Source control of cooking plus one filtered bedroom typically holds night-time PM2.5 below 25 µg/m³ in the demo model — roughly a 70% reduction from an unmanaged flat.`,
        limitation: `A purifier only treats the room it stands in; it cannot help if the door to the corridor is open. CADR ratings are measured in a sealed test chamber, so real rooms deliver less.`,
      },
      followUps: ['How do I set up ventilation timing?', 'What does HEPA actually catch?'],
    }),
  },
  {
    id: 'ventilation-timing',
    topic: 'ventilation',
    keywords: ['ventilate', 'ventilation', 'window', 'windows', 'open', 'air out', 'cross', 'fresh air'],
    phrases: ['open the windows', 'when to ventilate', 'how long to ventilate', 'cross ventilation'],
    build: (ctx) => ({
      topic: 'ventilation',
      confidence: 0.93,
      text: `Ventilation is about timing, not frequency. At an outdoor AQI of ${ctx.aqi}, leaving windows open all day imports the whole smog episode indoors.`,
      insight: {
        action: `Open two opposite windows for a 20-minute cross-burst between 13:00 and 16:00, then close everything before the 19:00 traffic peak. On a rainy or windy day, extend the window; on a still night, skip it.`,
        reasoning: `The 24-hour demo series bottoms out near 216 around midday and peaks above 318 before dawn. A short afternoon flush exchanges the indoor volume when ambient is lowest, which is strictly better than a long exchange during the peak.`,
        benefit: `Done daily, this pattern removes accumulated CO₂ and cooking byproducts while limiting the PM2.5 imported into the flat to roughly half of an all-day-open strategy.`,
        limitation: `The model assumes a well-sealed flat and even ambient concentration. If you live above a busy arterial road, the afternoon window may still be worse than keeping the windows shut and filtering instead.`,
      },
      followUps: ['Should I run the purifier while ventilating?', 'What about the kitchen extractor?'],
    }),
  },
  {
    id: 'exercise-timing',
    topic: 'exercise',
    keywords: ['exercise', 'walk', 'running', 'run', 'jog', 'gym', 'outdoor', 'park', 'morning'],
    phrases: ['morning walk', 'when to exercise', 'is it safe to run', 'outdoor exercise', 'go for a run'],
    build: () => ({
      topic: 'exercise',
      confidence: 0.91,
      text: `Outdoor exercise at dawn is the single most counter-productive habit during a winter smog episode: it combines the worst AQI of the day with a 2-4x increase in ventilation rate.`,
      insight: {
        action: `Move outdoor sessions to 13:00-16:00, cap them at 40 minutes, and keep to low-intensity steady work. If AQI stays above 300, train indoors instead.`,
        reasoning: `Your demo series shows AQI near 318 before sunrise against about 216 at midday. Breathing hard through the nose and mouth at that concentration multiplies the inhaled dose far beyond the concentration difference alone.`,
        benefit: `The same weekly volume shifted to the afternoon cuts estimated weekly inhaled PM2.5 by around 45% while preserving cardiovascular benefit, because the activity itself is unchanged.`,
        limitation: `AQI averages across a city. A park 2 km away behind a green belt may read meaningfully lower than your street — or higher, if it sits downwind of a construction site.`,
      },
      followUps: ['Is indoor air safer for a workout?', 'What time is best for the kids to play?'],
    }),
  },
  {
    id: 'sustainable-commuting',
    topic: 'commuting',
    keywords: ['commute', 'driving', 'car', 'metro', 'bus', 'transport', 'carpool', 'office', 'travel', 'traffic'],
    phrases: ['get to work', 'how should i travel', 'sustainable commute', 'carpool benefit'],
    build: (ctx) => {
      const modeLine =
        ctx.transportMode === 'private-car'
          ? 'Your profile records a private car as the primary mode, so the biggest single lever is splitting or replacing that run.'
          : `Your profile records ${ctx.transportMode.replace(/-/g, ' ')} as the primary mode, so the next gain comes from consistency rather than a mode switch.`;
      return {
        topic: 'commuting',
        confidence: 0.9,
        text: `Commuting is usually a household's largest transport emissions line, and it also exposes you to the highest concentrations you will breathe all day — in-cabin PM2.5 on an arterial route routinely runs 30-45% above ambient. ${modeLine}`,
        insight: {
          action: `Carpool two days a week, take the metro for the central leg, and route around arterial corridors even if it adds 5-6 minutes. Keep windows up in traffic and switch to recirculated air.`,
          reasoning: `A solo petrol car emits about 171 g CO₂e per km against roughly 41 g per passenger-km for a metro-bus mix. In-cabin exposure is highest in stop-and-go traffic, where the tailpipe sits at your breathing height.`,
          benefit: `Two carpool days a week save roughly 8.2 kg CO₂e each and cut your personal commute exposure by about a third; full metro substitution saves closer to 12.6 kg per round trip.`,
          limitation: `Public transport still has embodied emissions and last-mile exposure at the stop itself. If your route requires two changes and a 10-minute wait outdoors, the exposure trade-off is not obviously positive.`,
        },
        followUps: ['How much CO2 could we actually save?', 'What about cycling in this smog?'],
      };
    },
  },
  {
    id: 'household-emissions',
    topic: 'household-emissions',
    keywords: ['emissions', 'carbon', 'co2', 'footprint', 'climate', 'energy', 'electricity', 'appliance', 'save energy'],
    phrases: ['household emissions', 'carbon footprint', 'how much co2', 'reduce emissions'],
    build: (ctx) => ({
      topic: 'household-emissions',
      confidence: 0.88,
      text: `A typical urban Indian household of ${ctx.childrenCount + ctx.elderlyCount > 0 ? 'this profile' : 'four'} in the demo model emits around 1.6-2.4 t CO₂e a year from electricity, cooking and private travel combined. The clean-air actions and the climate actions overlap heavily.`,
      insight: {
        action: `Hit four lines: swap to an inverter 5-star appliance where one is due, shift 4 kWh off the 19:00-23:00 peak, replace one car run a day with a shared mode, and cook on induction or PNG for two meals a day.`,
        reasoning: `Grid power between 19:00 and 23:00 carries the highest emission intensity because peaker plants run on top of baseload. Transport and cooking are the other two lines where a single durable decision removes emissions for years.`,
        benefit: `Together those four moves are worth roughly 850-1,100 kg CO₂e a year in the demo model — around 40-50% of the household's controllable footprint — while also lowering the indoor pollution that drives the AQI problem.`,
        limitation: `These are modelled estimates on flat grid factors and average driving. Real savings depend on your actual tariff slab, driving distance and appliance load, so treat the numbers as directionally right, not audited.`,
      },
      followUps: ['Show me the appliance comparison', 'What is our weekly impact so far?'],
    }),
  },
  {
    id: 'hepa-filtration',
    topic: 'indoor-pollution',
    keywords: ['hepa', 'cadr', 'filter', 'purifier', 'clean air delivery', 'merv', 'diy'],
    phrases: ['which purifier', 'is hepa worth it', 'hepa filter', 'purifier rating'],
    build: (ctx) => ({
      topic: 'indoor-pollution',
      confidence: 0.87,
      text: `HEPA captures 99.97% of particles at 0.3 µm — exactly the size where PM2.5 does its damage. The honest caveat is that a purifier only cleans the room it is in, and only as fast as its CADR replaces the air.`,
      insight: {
        action: ctx.hasAirPurifier
          ? `Size the unit to about 2/3 of the room's floor area in CADR terms, run it on high for 20 minutes after cooking, then drop to sleep mode overnight.`
          : `For one bedroom, a box fan with a MERV-13 or HEPA panel taped to the intake delivers roughly 60-70% of a budget purifier for a fraction of the cost — seal the edges well.`,
        reasoning: `At ${ctx.aqi} outdoor AQI the infiltration load is substantial. A unit with CADR 300 m³/h turns over the air in a 16 m² bedroom about 5 times an hour, which is what actually holds the indoor level down.`,
        benefit: `Running the bedroom unit overnight keeps PM2.5 under 25 µg/m³ in the demo model, and the bedroom is where a person spends 7-8 hours breathing through the night.`,
        limitation: `HEPA does not remove gases, VOCs or NO₂ — you need activated carbon for those, and carbon saturates. A purifier with the door open to a corridor is effectively decoration.`,
      },
      followUps: ['How should I lay out the rooms?', 'Does ventilation undo the purifier?'],
    }),
  },
  {
    id: 'greetings',
    topic: 'general',
    keywords: ['hello', 'hi', 'hey', 'good morning', 'thanks', 'thank you', 'help'],
    phrases: ['how are you', 'what can you do', 'who are you'],
    build: (ctx) => ({
      topic: 'general',
      confidence: 0.8,
      text: `Hello! I am the Breathe AI assistant running fully on-device against local demo data for ${ctx.location}. Current demo AQI is ${ctx.aqi} (PM2.5 ${ctx.pm25} µg/m³). Ask me about smog, family protection, indoor air, ventilation, exercise timing, commuting or household emissions.`,
      insight: {
        action: `Pick one of the suggested questions below, or ask your own about any clean-air decision you are facing today.`,
        reasoning: `Every answer is composed from a local knowledge base plus your saved household profile, so the numbers reflect your household size, transport and cooking setup rather than generic advice.`,
        benefit: `You get a consistent four-part answer — action, reasoning, benefit and limitation — so you can judge the advice instead of just following it.`,
        limitation: `I am a deterministic mock engine for this demo build. I do not browse live AQI stations, call a real language model or give medical advice.`,
      },
      followUps: ['How bad is the smog right now?', 'How do I protect my family?'],
    }),
  },
  {
    id: 'cooking-emissions',
    topic: 'household-emissions',
    keywords: ['cooking', 'lpg', 'induction', 'gas', 'stove', 'fuel', 'chulha', 'biomass'],
    phrases: ['cooking emissions', 'switch to induction', 'which fuel', 'lpg vs induction'],
    build: (ctx) => {
      const method = ctx.cookingMethod.replace(/-/g, ' ');
      return {
        topic: 'household-emissions',
        confidence: 0.86,
        text: `Your profile records ${method} as the household cooking method. Cooking is the largest indoor source in the demo breakdown at 34% of the in-room load, so fuel choice and extraction timing change both your carbon line and your family's exposure.`,
        insight: {
          action:
            ctx.cookingMethod === 'induction'
              ? `Keep using induction, but still run the extractor — spice and oil aerosols are particulate even without combustion.`
              : `Move two meals a day to induction or PNG, and always start the extractor 60 seconds before the flame.`,
          reasoning: `Open-flame LPG cooking adds roughly 348 kg CO₂e a year plus NO₂ and ultrafine particles; induction on the demo grid factor comes out near 168 kg and produces almost no in-room combustion pollutant.`,
          benefit: `Two meals a day on induction save around 180 kg CO₂e a year and cut kitchen PM2.5 by roughly 85% relative to an open chulha in the demo model.`,
          limitation: `Induction shifts emissions to the power plant, so the gain depends on the grid factor — and it needs compatible cookware plus a stable supply. Biomass users may lack any affordable alternative.`,
        },
        followUps: ['What is the appliance comparison?', 'How do I ventilate the kitchen?'],
      };
    },
  },
  {
    id: 'health-and-medical',
    topic: 'general',
    keywords: ['symptom', 'breathless', 'cough', 'doctor', 'medical', 'medicine', 'heart', 'lung'],
    phrases: ['feeling unwell', 'seeing a doctor', 'is it dangerous', 'health effects'],
    build: (ctx) => ({
      topic: 'general',
      confidence: 0.75,
      text: `At AQI ${ctx.aqi} (Poor), prolonged outdoor exposure can cause breathing discomfort, and pre-existing heart or lung conditions may worsen. That is general air-quality guidance, not a diagnosis.`,
      insight: {
        action: `If someone in the household develops chest tightness, persistent cough or unusual breathlessness, move them indoors, switch on filtration, and contact a clinician. Keep inhalers and any prescribed medication within reach.`,
        reasoning: `Fine particles cross into the bloodstream and inflame airways and vascular tissue; effects accumulate over hours, so removing the source of exposure is the first lever anyone has.`,
        benefit: `Moving to filtered indoor air stops further dose accumulation quickly — most people notice relief within 30-60 minutes of clean-air exposure.`,
        limitation: `I cannot examine anyone, interpret symptoms or recommend medication. For anything that feels urgent, use emergency services rather than this demo application.`,
      },
      followUps: ['How do I create a clean-air room?', 'When is it safe to go outside?'],
    }),
  },
];

/** Entry returned when no keyword or phrase scores above the threshold. */
export const FALLBACK_ENTRY: KnowledgeEntry = {
  id: 'fallback',
  topic: 'general',
  keywords: [],
  phrases: [],
  build: (ctx) => ({
    topic: 'general',
    confidence: 0.4,
    text: `I could not map that question onto a known topic. My knowledge base covers winter smog, family protection, indoor pollution, ventilation timing, exercise scheduling, sustainable commuting and household emissions for ${ctx.location}.`,
    insight: {
      action: `Try one of the suggested prompts below, or rephrase using a keyword such as "ventilation", "mask", "commute", "CO2" or "purifier".`,
      reasoning: `The local engine scores your question against a fixed keyword and phrase index rather than generating free-form text, which keeps every answer deterministic and auditable.`,
      benefit: `Deterministic answers mean the same question always produces the same four-part explanation, so you can compare advice across days reliably.`,
      limitation: `Coverage is limited to the indexed topics. There is no live web search, no station-level data and no conversational memory beyond the current session.`,
    },
    followUps: ['How bad is the smog right now?', 'When should I open the windows?'],
  }),
};

export const SUGGESTED_PROMPTS = [
  'How bad is the winter smog right now?',
  'How should I protect my children and elderly parents?',
  'When is the right time to open the windows?',
  'Is it safe to go for a morning run?',
  'What is the most sustainable way to commute?',
  'How can we cut our household CO₂ emissions?',
  'Is indoor air actually cleaner than outside?',
  'Which room should we turn into the clean-air room?',
];
