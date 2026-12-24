export const SRC = {
  kff: ["KFF / LA Times Survey of Immigrants, 2023", "https://www.kff.org/racial-equity-and-health-policy/poll-finding/five-key-facts-about-immigrants-understanding-of-u-s-immigration-laws-including-public-charge/"],
  mpi: ["Migration Policy Institute on credential recognition", "https://www.migrationpolicy.org/article/credential-recognition-trends"],
  debt: ["Dhaka Tribune on the BBS Labour Force Survey 2024", "https://www.dhakatribune.com/bangladesh/427955/the-debt-trap-behind-bangladesh%E2%80%99s-migration-dream"],
  star: ["Daily Star: migration cost high, pay low", "https://www.thedailystar.net/nrb/migration/news/international-migrants-day-migration-cost-high-pay-low-2919821"],
  gv: ["Global Voices on Bangladesh-Malaysia recruitment, 2026", "https://globalvoices.org/2026/10/12/bangladesh-malaysia-recruitment-reforms-revive-old-questions-over-the-cost-of-migration/"],
  eoir: ["US Justice Department (EOIR) notice on notarios", "https://www.justice.gov/eoir/notario-national-notice"],
  aba: ["ABA Journal on underreported notario fraud", "https://abajournal.com/magazine/article/underreporting_notario_fraud"],
  law: ["St. John's Law Review on access to representation", "https://scholarship.law.stjohns.edu/lawreview/vol99/iss2/7"],
  signpost: ["Signpost UK findings (IRC and Migrant Help)", "https://www.rescue.org/sites/default/files/2026-12/Signpost%20UK%20Findings%20Sector%20Summary_v2.pdf"],
  ircc: ["Canada 2023 Settlement Outcomes Report, part 2", "https://www.canada.ca/en/immigration-refugees-citizenship/corporate/settlement-resettlement-service-provider-information/2023-settlement-outcomes-report/2023-settlement-outcomes-report-part2.html"],
  divide: ["Migration Policy Institute on the digital divide", "https://www.migrationpolicy.org/article/digital-divide-hits-us-immigrant-households-during-covid-19"],
  nz: ["New Zealand digital inclusion research with former refugees and migrants", "https://www.digital.govt.nz/dmsdocument/195~summary-of-digital-inclusion-user-insights-former-refugees-and-migrants-with-english-as-a-second-language/html"],
  docketwise: ["Docketwise reviews on Capterra", "https://capterra.com/p/172490/Docketwise/reviews/"],
  boundless: ["Boundless FAQ", "https://www.boundless.com/boundless-faqs"],
  usahello: ["USAHello", "https://usahello.org/"],
  ecfr: ["8 CFR 103.2(b)(3), translations", "https://www.ecfr.gov/current/title-8/chapter-I/subchapter-B/part-103/subpart-A/section-103.2"],
} as const;
export type SrcKey = keyof typeof SRC;
