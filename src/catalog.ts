import { builtInCompanies } from './companies'

export const categories = ['Product', 'MNC / GCC', 'Payments & fintech', 'Startups', 'IT services', 'Banking & finance', 'Other sectors'] as const
export type Category = typeof categories[number]
export type CatalogCompany = { name: string; url: string; category: Category }

// Public company websites and career pages. A website is used when a career page is unavailable.
const additions: Partial<Record<Category, string>> = {
  Product: `
Tally Solutions|tallysolutions.com|/careers
LeadSquared|leadsquared.com|/careers/
Kissflow|kissflow.com|/careers
Newgen Software|newgensoft.com|/careers/
DronaHQ|dronahq.com|/careers
TestMu AI|testmuai.com|/careers
Hasura|hasura.io|/careers
Atlan|atlan.com|/careers
Sarvam AI|sarvam.ai|/careers
Uniphore|uniphore.com|/careers
Yellow.ai|yellow.ai|/careers
Exotel|exotel.com|/careers
Intellect Design Arena|intellectdesign.com|/careers
Darwinbox|darwinbox.com|/careers
Keka|keka.com|/careers
Facilio|facilio.com|/careers
Sprinklr|sprinklr.com|/careers
CleverTap|clevertap.com|/careers
MoEngage|moengage.com|/careers
Capillary Technologies|capillarytech.com|/careers
Amagi|amagi.com|/careers
Murf AI|murf.ai|/careers
Haptik|haptik.ai|/careers
Rocketlane|rocketlane.com|/careers
Sprinto|sprinto.com|/careers
Facets.cloud|facets.cloud|/careers
Spendflo|spendflo.com|/careers
Fyle|fylehq.com|/careers
Wingify|wingify.com|/careers
WebEngage|webengage.com|/careers
Frappe Technologies|frappe.io|/careers
WhatBytes|whatbytes.com
Browserbase|browserbase.com|/careers
Ozonetel|ozonetel.com|/careers
JungleWorks|jungleworks.com|/careers
Nanonets|nanonets.com|/careers
Observe.AI|observe.ai|/careers
Mad Street Den|madstreetden.com
Fractal|fractal.ai|/careers
Innovaccer|innovaccer.com|/careers
RateGain|rategain.com|/careers
Leena AI|leena.ai|/careers
Hiver|hiverhq.com|/careers
SurveySparrow|surveysparrow.com|/careers
Grazitti Interactive|grazitti.com|/careers
HighRadius|highradius.com|/careers
O9 Solutions|o9solutions.com|/careers
Pando|pando.ai|/careers
Vymo|vymo.com|/careers
Appsmith|appsmith.com|/careers
Increff|increff.com|/careers
Unstop|unstop.com/careers
Wingman|trywingman.com
`,
  'MNC / GCC': `
Amazon Web Services|aws.amazon.com|/careers
Netflix|jobs.netflix.com
Walmart|careers.walmart.com
Target|corporate.target.com|/careers
Tesco|tescogroup.com|/careers/
Tesco Bengaluru|tescobengaluru.com|/careers/
Bosch|bosch.in|/careers/
Siemens|siemens.com|/global/en/company/jobs.html
Siemens Healthineers|siemens-healthineers.com|/careers
Philips|philips.com|/careers
Samsung|samsung.com|/in/about-us/careers/
LG Electronics|lg.com|/global/careers
Sony|sony.com|/en/SonyInfo/Jobs/
Panasonic|panasonic.com|/global/corporate/jobs.html
Ericsson|ericsson.com|/en/careers
Nokia|nokia.com|/about-us/careers/
ABB|abb.com|/global/en/company/careers
Schneider Electric|se.com|/ww/en/about-us/careers/
Honeywell|careers.honeywell.com
GE Aerospace|geaerospace.com|/careers
GE Vernova|gevernova.com|/careers
Mercedes-Benz|group.mercedes-benz.com|/careers/
BMW Group|bmwgroup.com|/en/careers.html
Volkswagen|volkswagen-group.com|/en/careers-15965
Continental|continental.com|/en/career/
Renault Nissan|renaultgroup.com|/en/careers/
Shell|shell.com|/careers.html
BP|bp.com|/en/global/corporate/careers.html
ExxonMobil|jobs.exxonmobil.com
Chevron|careers.chevron.com
Maersk|maersk.com|/careers
DHL|careers.dhl.com
Airbus|airbus.com|/en/careers
Boeing|jobs.boeing.com
Thomson Reuters|thomsonreuters.com|/en/careers
Elsevier|elsevier.com|/about/careers
RELX|relx.com|/careers
Booking.com|careers.booking.com
Expedia Group|lifeatexpediagroup.com
Airbnb|careers.airbnb.com
LinkedIn|careers.linkedin.com
Spotify|lifeatspotify.com
Dropbox|jobs.dropbox.com
Canva|canva.com|/careers/
Figma|figma.com|/careers/
Notion|notion.com|/careers
Databricks|databricks.com|/company/careers
Snowflake|careers.snowflake.com
MongoDB|mongodb.com|/company/careers
Elastic|elastic.co|/careers
Confluent|confluent.io|/careers/
Cloudflare|cloudflare.com|/careers/
Twilio|twilio.com|/en-us/company/jobs
Zoom|zoom.com|/en/careers/
ZoomInfo|zoominfo.com|/about/careers
Workiva|workiva.com|/careers
Autodesk|autodesk.com|/careers
PTC|ptc.com|/en/careers
Texas Instruments|ti.com|/careers
Micron|micron.com|/about/careers
AMD|amd.com|/en/corporate/careers.html
Arm|arm.com|/company/careers
Applied Materials|appliedmaterials.com|/us/en/careers.html
Synopsys|synopsys.com|/company/careers.html
Cadence|cadence.com|/en_US/home/company/careers.html
Bosch Global Software Technologies|bosch-softwaretechnologies.com|/careers
`,
  'Payments & fintech': `
Zerodha|zerodha.com|/careers/
Easebuzz|easebuzz.in|/careers
Airpay|airpay.co.in|/careers
Infibeam Avenues|infibeamavenues.com|/careers
IppoPay|ippopay.com|/careers
NTT DATA Payment Services|nttdatapay.com
PayGlocal|payglocal.in|/careers
Decentro|decentro.tech|/careers
OneCard|getonecard.app|/careers
KreditBee|kreditbee.in|/careers
Moneyview|moneyview.in|/careers
Navi|navi.com|/careers
Fibe|fibe.in|/careers
CASHe|cashe.co.in|/careers
FinBox|finbox.in|/careers
Hyperface|hyperface.co|/careers
Card91|card91.io|/careers
Yap|yapilabs.com|/careers
Rupeek|rupeek.com|/careers
Niyo|goniyo.com|/careers
CoinDCX|coindcx.com|/careers
CoinSwitch|coinswitch.co|/careers
Upstox|upstox.com|/careers/
Angel One|angelone.in|/careers
INDmoney|indmoney.com|/careers
RupeeCircle|rupeecircle.com
MProfit|mprofit.in|/careers
NSE|nseindia.com|/careers
BSE|bseindia.com|/careers
CAMS|camsonline.com|/careers
Protean eGov|protean-tinpan.com|/careers
CredAvenue / Yubi|go-yubi.com|/careers/
Fampay|fampay.in|/careers
CashKaro|cashkaro.com|/careers
EnKash|enkash.com|/careers
Karbon|karboncard.com|/careers
Jiffy.ai|jiffy.ai|/careers
Deciml|deciml.in
`,
  Startups: `
Acko|acko.com|/careers
Digit Insurance|godigit.com|/careers
Apna|apna.co|/careers
Blackbuck|blackbuck.com|/careers
CarDekho|cardekho.com|/careers
Curefit|cult.fit|/careers
Droom|droom.in|/careers
EaseMyTrip|easemytrip.com|/careers
Eruditus|eruditus.com|/careers
GlobalBees|globalbees.com|/careers
Good Glamm Group|thegoodglammgroup.com|/careers
Licious|licious.in|/careers
Mamaearth|mamaearth.in|/careers
Honasa Consumer|honasa.in|/careers
MapmyIndia|mapmyindia.com|/careers
Mensa Brands|mensabrands.com|/careers
Moglix|moglix.com|/careers
NoBroker|nobroker.in|/careers
OfBusiness|ofbusiness.com|/careers
PharmEasy|pharmeasy.in|/careers
Pristyn Care|pristyncare.com|/careers
Rebel Foods|rebelfoods.com|/careers
ShareChat|sharechat.com|/careers
Spinny|spinny.com|/careers
upGrad|upgrad.com|/careers
Vedantu|vedantu.com|/careers
Zetwerk|zetwerk.com|/careers
CARS24|cars24.com|/careers
FirstCry|firstcry.com|/careers
Porter|porter.in|/careers
Netradyne|netradyne.com|/careers
Ather Energy|atherenergy.com|/careers
Rapido|rapido.bike|/careers
Krutrim|olakrutrim.com|/careers
Shiprocket|shiprocket.in|/careers/
Purplle|purplle.com|/careers
Physics Wallah|pw.live|/careers
Games24x7|games24x7.com|/careers
Oxyzo|oxyzo.in|/careers
Xpressbees|xpressbees.com|/careers
Livspace|livspace.com|/careers
ElasticRun|elastic.run|/careers
DealShare|dealshare.in|/careers
LEAD School|leadschool.in|/careers
boAt|boat-lifestyle.com|/pages/careers
Drools|drools.com
Infra.Market|infra.market|/careers
MPL|mpl.live|/careers
MediBuddy|medibuddy.in|/careers
Practo|practo.com|/company/careers
Healthify|healthifyme.com|/careers
Ola Electric|olaelectric.com|/careers
Euler Motors|eulermotors.com|/careers
The Better India|thebetterindia.com|/careers
UrbanPiper|urbanpiper.com|/careers
Ninjacart|ninjacart.com|/careers
DeHaat|agrevolution.in|/careers
AgroStar|agrostar.in|/careers
Country Delight|countrydelight.in|/careers
Fassos|faasos.com
Atomberg|atomberg.com|/careers
Wakefit|wakefit.co|/pages/careers
Furlenco|furlenco.com|/careers
Lenskart|lenskart.com|/careers
Sugar Cosmetics|in.sugarcosmetics.com|/pages/careers
AppsForBharat|appsforbharat.com|/careers
Pixxel|pixxel.space|/careers
Agnikul Cosmos|agnikul.in|/careers
Skyroot Aerospace|skyroot.in|/careers
GalaxEye|galaxeye.space|/careers
ideaForge|ideaforgetech.com|/careers
Tonbo Imaging|tonboimaging.com
`,
  'IT services': `
Tech Mahindra|careers.techmahindra.com
LTIMindtree|ltimindtree.com|/careers/
Persistent Systems|persistent.com|/careers/
Mphasis|mphasis.com|/home/careers.html
Genpact|genpact.com|/careers
Hexaware|hexaware.com|/careers/
Birlasoft|birlasoft.com|/careers/
Coforge|coforge.com|/careers
KPIT|kpit.com|/careers/
Sonata Software|sonata-software.com|/careers/
Zensar|zensar.com|/careers
Virtusa|virtusa.com|/careers
GlobalLogic|globallogic.com|/careers/
UST|ust.com|/en/careers
Tata Elxsi|tataelxsi.com|/careers
Cyient|cyient.com|/careers
Nagarro|nagarro.com|/en/careers
EPAM|epam.com|/careers
Endava|endava.com|/en/careers
LTTS|ltts.com|/careers
Xoriant|xoriant.com|/careers
Happiest Minds|happiestminds.com|/careers
Sasken|sasken.com|/careers
Prodapt|prodapt.com|/careers
ValueLabs|valuelabs.com|/careers
`,
  'Banking & finance': `
HDFC Bank|hdfcbank.com|/personal/about-us/careers
ICICI Bank|icicibank.com|/careers
Axis Bank|axisbank.com|/careers
Kotak Mahindra Bank|kotak.com|/en/careers.html
State Bank of India|sbi.co.in|/web/careers
IndusInd Bank|indusind.com|/in/en/personal/careers.html
IDFC FIRST Bank|idfcfirstbank.com|/careers
Federal Bank|federalbank.co.in|/careers
Yes Bank|yesbank.in|/careers
RBL Bank|rblbank.com|/careers
Bank of Baroda|bankofbaroda.in|/careers
HSBC|hsbc.com|/careers
Citi|jobs.citi.com
Barclays|search.jobs.barclays
Deutsche Bank|careers.db.com
UBS|ubs.com|/global/en/careers.html
BNP Paribas|group.bnpparibas|/en/careers
Societe Generale|societegenerale.com|/en/careers
Standard Chartered|sc.com|/en/careers/
Northern Trust|northerntrust.com|/united-states/about-us/careers
State Street|careers.statestreet.com
Wells Fargo|wellsfargojobs.com
Fidelity Investments|jobs.fidelity.com
Fidelity International|fidelityinternational.com|/careers/
BlackRock|careers.blackrock.com
American International Group|aig.com|/about-us/careers
`,
}
const previousCategory = (category: string, name: string): Category => {
  if (category === 'India product') return 'Product'
  if (category === 'Payments & fintech') return 'Payments & fintech'
  if (['TCS', 'Infosys', 'Wipro', 'HCLTech', 'Accenture', 'Deloitte', 'Cognizant', 'Capgemini', 'Thoughtworks'].includes(name)) return 'IT services'
  if (['Goldman Sachs', 'JPMorgan Chase', 'Morgan Stanley'].includes(name)) return 'Banking & finance'
  return 'MNC / GCC'
}
function buildCatalog(): CatalogCompany[] {
  const result: CatalogCompany[] = builtInCompanies.map(c => ({ ...c, category: previousCategory(c.category, c.name) }))
  const seen = new Set(result.map(c => c.name.toLowerCase()))
  for (const [category, lines] of Object.entries(additions)) {
    for (const line of lines.trim().split('\n')) {
      const [name, domain, path = ''] = line.trim().split('|')
      if (!name || !domain || seen.has(name.toLowerCase())) continue
      seen.add(name.toLowerCase())
      result.push({ name, url: `https://${domain}${path}`, category: category as Category })
    }
  }
  return result
}
export const catalog = buildCatalog()
export const catalogByName = new Map(catalog.map(c => [c.name.toLowerCase(), c]))
