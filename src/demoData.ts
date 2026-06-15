import { DecisionReport } from "./types";

export const DEMO_DECISION: DecisionReport = {
  id: "demo-tesla-vs-rav4",
  title: "Should I buy a Tesla Model Y or a Toyota RAV4 Hybrid?",
  description: "I have a 30-mile daily commute, live in a suburb where home charging is possible, but frequently take 300-mile road trips to see family in areas with colder winters.",
  optionA: "Tesla Model Y (Full EV)",
  optionB: "Toyota RAV4 Hybrid (Gas/Electric)",
  timestamp: new Date().toISOString(),
  overview: "This decision balances the high-tech, pure electric excitement of the Model Y against the ultra-reliable, long-range comfort of a hybrid RAV4. Key considerations revolve around carbon footprint, maintenance costs, and winter charging infrastructure versus freedom from range anxiety.",
  pros_cons: {
    optionA: {
      name: "Tesla Model Y (Full EV)",
      pros: [
        {
          id: "tesla-pro-fuel",
          title: "Extremely Low Fuel Cost",
          text: "Home charging overnight costs roughly 70% less than purchasing regular gasoline for the same commute mileage.",
          score: 5
        },
        {
          id: "tesla-pro-tech",
          title: "Industry-Leading Technology",
          text: "Full over-the-air system updates, excellent pilot assist, built-in dashcam, and a premium center console interface.",
          score: 4
        },
        {
          id: "tesla-pro-maintenance",
          title: "Simplified Maintenance",
          text: "No engine oil changes, spark plugs, or smog checks. Substantially fewer moving parts means fewer mechanical wear-outs.",
          score: 4
        }
      ],
      cons: [
        {
          id: "tesla-con-insurance",
          title: "Higher Insurance Premiums",
          text: "Insurance rates for pure electric vehicles are typically 25-40% higher due to expensive battery replacements and certified repair networks.",
          score: 4
        },
        {
          id: "tesla-con-cold",
          title: "Cold Weather Range Drop",
          text: "In temperatures below freezing, battery efficiency drops by 20-30%, requiring more frequent charges during winter family trips.",
          score: 5
        },
        {
          id: "tesla-con-depreciation",
          title: "Market Depreciation Risks",
          text: "Frequent OEM price cuts and rapidly advancing battery tech make EV depreciation curves steeper than traditional hybrids.",
          score: 3
        }
      ]
    },
    optionB: {
      name: "Toyota RAV4 Hybrid (Gas/Electric)",
      pros: [
        {
          id: "toyota-pro-range",
          title: "Zero Range Anxiety",
          text: "A massive 580-mile combined range allows you to travel anywhere with standard 5-minute gasoline refills.",
          score: 5
        },
        {
          id: "toyota-pro-resale",
          title: "Legendary Resale Value",
          text: "Toyota hybrids hold their value exceptionally well and have an established secondary market of pragmatic buyers.",
          score: 4
        },
        {
          id: "toyota-pro-reliability",
          title: "Proven Winter Durability",
          text: "Standard mechanical e-AWD handles deep snow with predictability, without safety or range performance penalties in high cold.",
          score: 4
        }
      ],
      cons: [
        {
          id: "toyota-con-oil",
          title: "Frequent Recurring Maintenance",
          text: "Regular oil services, fluid flushes, belt replacements, and emission check requirements are still present.",
          score: 3
        },
        {
          id: "toyota-con-performance",
          title: "Lacks Interactive Thrill",
          text: "CVT transmission engine drone and conservative acceleration can feel uninspiring compared to instant EV torque.",
          score: 3
        },
        {
          id: "toyota-con-fuel",
          title: "Dependent on Oil Volatility",
          text: "Vulnerable to sudden gasoline price spikes, making long-term fuel budgeting less predictable.",
          score: 4
        }
      ]
    }
  },
  swot: {
    strengths: [
      { id: "swot-s1", title: "Carbon-Free Operation", description: "Zero tailpipe emissions and option to power completely on home solar.", score: 5 },
      { id: "swot-s2", title: "Instant Power & Fun", description: "Incredible daily driving dynamics, instant torque, and silent cabin environment.", score: 4 },
      { id: "swot-s3", title: "Supercharger Network", description: "Tesla's proprietary charging network provides seamless navigation and high reliability.", score: 5 }
    ],
    weaknesses: [
      { id: "swot-w1", title: "Charger Installation Cost", description: "Upfront cost to install a level-2 charger in the garage ($600-$1500).", score: 3 },
      { id: "swot-w2", title: "Stiffer Riding Suspension", description: "Model Y has a firm, sporty ride that communicates road bumps more than the RAV4.", score: 3 }
    ],
    opportunities: [
      { id: "swot-o1", title: "Utility Rebates", description: "Off-peak electricity credits offered by local power utilities during night hours.", score: 4 },
      { id: "swot-o2", title: "Federal/State Tax Credits", description: "Potential tax incentives reducing upfront acquisition cost of pure EVs.", score: 5 }
    ],
    threats: [
      { id: "swot-t1", title: "Apartment/Rental Friction", description: "If you relocate to a home without charging, EV ownership convenience suffers dramatically.", score: 4 },
      { id: "swot-t2", title: "Grid Outages", description: "Severe storms impacting regional power delivery can prevent overnight refills.", score: 3 }
    ]
  },
  comparison: [
    {
      id: "comp-cost",
      criterionName: "Upfront Cost & Incentives",
      description: "Evaluation of purchasing costs, financing rates, and direct state rebates.",
      optionAScore: 7,
      optionBScore: 8,
      optionAExplanation: "Higher list price, offset by tax credits. Financing promos vary.",
      optionBExplanation: "Lower list price, extremely high price stability. Virtually no tax credits."
    },
    {
      id: "comp-commute",
      criterionName: "Daily Commuting",
      description: "Cost-efficiency, cabin comfort, and driving assist systems during bumper-to-bumper traffic.",
      optionAScore: 10,
      optionBScore: 6,
      optionAExplanation: "Pure silent EV driving with Autopilot simplifies heavy traffic.",
      optionBExplanation: "Hybrid system is efficient but engine kicks off and on continuously in stop-and-go."
    },
    {
      id: "comp-roadtrips",
      criterionName: "Long-Range Roadtrips",
      description: "Convenience, time spent stops, food options, and navigation planning on 300+ mile routes.",
      optionAScore: 6,
      optionBScore: 10,
      optionAExplanation: "Requires routed Supercharger stops (20-30 min each). Colder weather amplifies this.",
      optionBExplanation: "Infinite range flexibility with gas stations at every exit."
    },
    {
      id: "comp-reliability",
      criterionName: "Longevity & Reliability",
      description: "Expected vehicle lifespan, battery health over 10 years, and brand reputation.",
      optionAScore: 8,
      optionBScore: 10,
      optionAExplanation: "Excellent motor life, but battery pack will experience 8-12% degradation after a decade.",
      optionBExplanation: "Toyota's hybrid systems are taxi-level durable and easily last 200,000+ miles."
    }
  ],
  verdict: {
    recommendedOption: "Tesla Model Y (Full EV)",
    ratio: 58,
    logic: "Since you can easily charge at home and your daily commute is under 40 miles, the Tesla Model Y will deliver substantial fuel savings and superior technology. The cold weather road trip concern is valid, but the safety and high availability of the Tesla Supercharger network completely handles the trip comfort with minimal routing delay.",
    riskMitigation: "To minimize winter range penalties, pre-condition the battery cabin while plugged into wall power before departing, and ensure you purchase a snow-certified set of tires to offset weight traction dynamics.",
    nextSteps: [
      "Contact an electrician to obtain a quote for installing a standard NEMA 14-50 home charger outlet.",
      "Schedule back-to-back test drives on any rainy/cold day to compare suspension firmness directly.",
      "Check with your auto insurance agent to get exact comparative premium rates for both models."
    ],
    gutCheckQuestion: "If you woke up tomorrow and both cars were fully charged in your driveway, which key would you naturally grab first for a fun drive?"
  }
};
