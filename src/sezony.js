// Ročné obdobia podľa kalendára: čo je v hre len určitú časť roka. Mesiac sa berie zo spoločného času, aby ho mali všetci rovnaký; ?mesiac=4 ho na skúšku prestaví.
const skus = typeof location !== 'undefined' ? +new URLSearchParams(location.search).get('mesiac') || 0 : 0;
export const mesiac = now => skus || new Date(now + 36e5).getUTCMonth() + 1;
// sob Rudko prichádza len na Vianoce
export const vianoce = now => mesiac(now) === 12;
