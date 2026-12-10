import { useAppStore, type Lang } from './store';

// Lightweight i18n for the onboarding + login flow. The rest of the app is not
// translated yet; add keys here and useT() in a screen as screens are localised.
type Dict = Record<string, string>;

const en: Dict = {
  chooseLanguage: 'Choose your language',
  tagline: 'Pharmacy & essentials, delivered',
  changeLater: 'You can change this later in Profile.',
  continue: 'Continue',
  privacyTerms: 'Privacy and terms',
  enterMobile: 'Enter your mobile number',
  sendCodeInfo: 'We will send a 6-digit code by SMS. No password needed.',
  mobileNumber: 'Mobile number',
  neverShare: 'We never share your number.',
  needHelp: 'Need help?',
  sendCode: 'Send code',
  sending: 'Sending…',
  invalidPhone: 'Enter a valid mobile number.',
  couldNotSend: 'Could not send the code. Please try again.',
  enterCode: 'Enter the code',
  sentTo: 'Sent to {phone}',
  edit: 'Edit',
  devCode: 'Dev code: {code}',
  sixDigit: '6-digit code',
  verify: 'Verify',
  verifying: 'Verifying…',
  resendIn: 'Resend code in {time}',
  canResendNow: 'You can resend now',
  didntGet: "Didn't get the code? Resend",
  wrongCode: 'Wrong code, {n} tries left',
  expired: 'That code expired. Request a new one.',
  tooMany: 'Too many wrong tries. Request a new code.',
  alreadyUsed: 'That code was already used. Request a new one.',
  couldNotVerify: 'Could not verify. Please try again.',
};

const hi: Dict = {
  chooseLanguage: 'अपनी भाषा चुनें',
  tagline: 'दवाइयाँ और ज़रूरी सामान, घर तक',
  changeLater: 'आप इसे बाद में प्रोफ़ाइल में बदल सकते हैं।',
  continue: 'जारी रखें',
  privacyTerms: 'गोपनीयता और शर्तें',
  enterMobile: 'अपना मोबाइल नंबर दर्ज करें',
  sendCodeInfo: 'हम SMS से 6 अंकों का कोड भेजेंगे। पासवर्ड की ज़रूरत नहीं।',
  mobileNumber: 'मोबाइल नंबर',
  neverShare: 'हम आपका नंबर कभी साझा नहीं करते।',
  needHelp: 'मदद चाहिए?',
  sendCode: 'कोड भेजें',
  sending: 'भेज रहे हैं…',
  invalidPhone: 'कृपया मान्य मोबाइल नंबर दर्ज करें।',
  couldNotSend: 'कोड नहीं भेजा जा सका। कृपया पुनः प्रयास करें।',
  enterCode: 'कोड दर्ज करें',
  sentTo: '{phone} पर भेजा गया',
  edit: 'बदलें',
  devCode: 'डेव कोड: {code}',
  sixDigit: '6 अंकों का कोड',
  verify: 'सत्यापित करें',
  verifying: 'सत्यापित हो रहा है…',
  resendIn: '{time} में दोबारा भेजें',
  canResendNow: 'अब आप दोबारा भेज सकते हैं',
  didntGet: 'कोड नहीं मिला? दोबारा भेजें',
  wrongCode: 'गलत कोड, {n} प्रयास बाकी',
  expired: 'वह कोड समाप्त हो गया। नया अनुरोध करें।',
  tooMany: 'बहुत बार गलत प्रयास। नया कोड अनुरोध करें।',
  alreadyUsed: 'वह कोड पहले ही इस्तेमाल हो चुका। नया अनुरोध करें।',
  couldNotVerify: 'सत्यापित नहीं कर सके। कृपया पुनः प्रयास करें।',
};

const gu: Dict = {
  chooseLanguage: 'તમારી ભાષા પસંદ કરો',
  tagline: 'દવા અને જરૂરી ચીજો, ઘરે પહોંચાડી',
  changeLater: 'તમે તેને પછી પ્રોફાઇલમાં બદલી શકો છો.',
  continue: 'આગળ વધો',
  privacyTerms: 'ગોપનીયતા અને શરતો',
  enterMobile: 'તમારો મોબાઇલ નંબર દાખલ કરો',
  sendCodeInfo: 'અમે SMS દ્વારા 6 અંકનો કોડ મોકલીશું. પાસવર્ડની જરૂર નથી.',
  mobileNumber: 'મોબાઇલ નંબર',
  neverShare: 'અમે તમારો નંબર ક્યારેય શેર કરતા નથી.',
  needHelp: 'મદદ જોઈએ છે?',
  sendCode: 'કોડ મોકલો',
  sending: 'મોકલી રહ્યા છીએ…',
  invalidPhone: 'કૃપા કરીને માન્ય મોબાઇલ નંબર દાખલ કરો.',
  couldNotSend: 'કોડ મોકલી શકાયો નહીં. કૃપા કરીને ફરી પ્રયાસ કરો.',
  enterCode: 'કોડ દાખલ કરો',
  sentTo: '{phone} પર મોકલ્યો',
  edit: 'બદલો',
  devCode: 'ડેવ કોડ: {code}',
  sixDigit: '6 અંકનો કોડ',
  verify: 'ચકાસો',
  verifying: 'ચકાસી રહ્યા છીએ…',
  resendIn: '{time} માં ફરી મોકલો',
  canResendNow: 'તમે હવે ફરી મોકલી શકો છો',
  didntGet: 'કોડ મળ્યો નથી? ફરી મોકલો',
  wrongCode: 'ખોટો કોડ, {n} પ્રયાસ બાકી',
  expired: 'તે કોડ સમાપ્ત થયો. નવો વિનંતી કરો.',
  tooMany: 'ઘણા ખોટા પ્રયાસ. નવો કોડ વિનંતી કરો.',
  alreadyUsed: 'તે કોડ પહેલેથી વપરાયો. નવો વિનંતી કરો.',
  couldNotVerify: 'ચકાસી શક્યા નહીં. કૃપા કરીને ફરી પ્રયાસ કરો.',
};

const dict: Record<Lang, Dict> = { en, hi, gu };

const fill = (s: string, vars?: Record<string, string | number>) =>
  vars ? s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? '')) : s;

export type TFn = (key: keyof typeof en, vars?: Record<string, string | number>) => string;

// Reads the current language from the store, so screens re-render on setLang.
export function useT(): TFn {
  const lang = useAppStore((s) => s.lang);
  return (key, vars) => fill((dict[lang] ?? en)[key] ?? en[key] ?? String(key), vars);
}
