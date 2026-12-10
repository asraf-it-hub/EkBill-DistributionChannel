import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { enableAnalytics, getAnalyticsConsent, recordAnalyticsConsent, trackDownloadClick, trackPageView } from './analytics';
import './styles.css';
import './support.css';

const apkFile = 'https://github.com/asraf-it-hub/OneBill-DistributionChannel/releases/download/v1.0.0/app-arm64-v8a-release.apk';
const supportEmail = 'onebill.support@gmail.com';
const siteUrl = 'https://ekbill.pages.dev';

function LogoImage({ alt = '', ...props }) {
  return <picture className="logo-picture" style={{ display: 'contents' }}><source srcSet="/assets/ekbill-logo.webp" type="image/webp"/><img src="/assets/ekbill-logo.png" alt={alt} {...props}/></picture>;
}

const consentCopy = {
  en: { message: 'We use Google Analytics to understand visits and improve this website. It does not receive form contents, customer details, invoices, or other business records.', accept: 'Allow analytics', decline: 'Decline', privacy: 'Privacy policy' },
  hi: { message: 'हम वेबसाइट को बेहतर बनाने के लिए Google Analytics का उपयोग करते हैं। इसे फ़ॉर्म की सामग्री, ग्राहक विवरण, इनवॉइस या अन्य व्यापार रिकॉर्ड नहीं भेजे जाते।', accept: 'एनालिटिक्स की अनुमति दें', decline: 'मना करें', privacy: 'गोपनीयता नीति' },
  te: { message: 'ఈ వెబ్‌సైట్‌ను మెరుగుపరచడానికి Google Analytics ఉపయోగిస్తాము. ఫారమ్ విషయాలు, కస్టమర్ వివరాలు, ఇన్‌వాయిస్‌లు లేదా ఇతర వ్యాపార రికార్డులు దీనికి పంపబడవు.', accept: 'అనలిటిక్స్ అనుమతించండి', decline: 'వద్దు', privacy: 'గోప్యతా విధానం' },
};

function AnalyticsConsent() {
  const [consent, setConsent] = useState(() => getAnalyticsConsent());
  const savedLanguage = localStorage.getItem('onebill-site-language');
  const lang = ['en', 'hi', 'te'].includes(savedLanguage) ? savedLanguage : 'en';
  const copy = consentCopy[lang];

  useEffect(() => {
    if (consent === 'granted') {
      enableAnalytics();
      const timer = window.setTimeout(trackPageView, 0);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [consent]);

  if (consent) return null;
  return <aside className="analytics-consent" role="dialog" aria-label="Analytics consent">
    <p>{copy.message} <a href="/privacy-policy">{copy.privacy}</a></p>
    <div className="analytics-consent-actions">
      <button className="button button-primary" type="button" onClick={() => { recordAnalyticsConsent('granted'); setConsent('granted'); }}>{copy.accept}</button>
      <button className="button button-outline" type="button" onClick={() => { recordAnalyticsConsent('denied'); setConsent('denied'); }}>{copy.decline}</button>
    </div>
  </aside>;
}

function setPageSEO({ title, description, path, schema }) {
  const url = `${siteUrl}${path}`;
  document.title = title;
  const setMeta = (attribute, key, content) => {
    let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
    if (!element) {
      element = document.createElement('meta');
      element.setAttribute(attribute, key);
      document.head.appendChild(element);
    }
    element.setAttribute('content', content);
  };
  setMeta('name', 'description', description);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:url', url);
  setMeta('property', 'og:type', 'website');
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', description);
  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = url;
  if (schema) {
    const schemaElement = document.getElementById('ekbill-structured-data');
    if (schemaElement) schemaElement.textContent = JSON.stringify(schema);
  }
}
// These are Supabase's browser-safe publishable settings. They are not
// service-role credentials and are safe to include in a public Pages bundle.
// Keep the environment-variable override for previews and other deployments,
// while the fallback prevents a production build from silently disabling the
// public deletion form when Pages variables were not configured.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://xohoflgjopudlhkdzwos.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_99Osm7an2ciABUjI5WxiOQ_qk5CfMAZ';
const configuredDeleteRedirectUrl = import.meta.env.VITE_DELETE_REDIRECT_URL?.trim();
const isLocalRedirect = configuredDeleteRedirectUrl && /^(https?:\/\/)?(localhost|127\.0\.0\.1)(:\d+)?\//i.test(configuredDeleteRedirectUrl);
const deleteRedirectUrl = !isLocalRedirect && configuredDeleteRedirectUrl
  ? configuredDeleteRedirectUrl
  : `${window.location.origin}/delete-account`;
let supabase = null;
let supabaseClientPromise = null;
function loadSupabaseClient() {
  if (supabase) return Promise.resolve(supabase);
  if (!supabaseUrl || !supabaseAnonKey) return Promise.resolve(null);
  supabaseClientPromise ??= import('@supabase/supabase-js').then(({ createClient }) => {
    supabase = createClient(supabaseUrl, supabaseAnonKey);
    return supabase;
  });
  return supabaseClientPromise;
}
const content = {
  en: {
    nav: ['Features', 'How it works', 'Sample invoice', 'Customer care', 'Privacy policy', 'FAQ'],
    download: 'Download app',
    heroEyebrow: 'BILLING THAT KEEPS BUSINESS MOVING', heroTitle: <>Make every bill<br/><em>clear and simple.</em></>,
    heroText: 'Create invoices, follow customer balances and record daily income and expenses for shops, retailers, wholesalers and service businesses—all from one Android app that works offline.',
    explore: 'See what’s inside', heroNotes: ['Offline billing', 'Customer balances', 'UPI QR on bills'],
    strip: ['BUILT AROUND THE DAILY WORK', 'Invoices', 'Customers', 'Income', 'Expenses', 'Inventory'],
    featureEyebrow: 'ONE APP, THE ESSENTIALS', featureTitle: <>Less time chasing details.<br/><em>More time for your business.</em></>, featureIntro: 'Start with the everyday work. Open each item to see what EkBill helps you manage.', featureLink: 'See how it works',
    features: [
      ['Invoices that do the math', 'Create invoices with line items, discounts, interest, due dates and a balance that is easy to understand.', 'Add customer and business details, then preview, print or share the invoice PDF. A UPI QR can be included using the payment details saved for the business.'],
      ['Customer khata, at a glance', 'See what each customer has been billed, what they have paid and what is still due.', 'Open a customer to review invoices and payment history. Record a payment against an invoice to update the remaining balance.'],
      ['Income & expenses', 'Keep customer payments, other income and day-to-day expenses together.', 'Income can include customer payments and manual owner entries. Expenses can be added and reviewed from their own section.'],
      ['Work offline', 'Your business records are stored in a local database on your device, so core billing works without a connection.', 'The app uses Drift and SQLite locally. Cloud sign-in and sync are available when the app is configured for Supabase.'],
      ['Use your language', 'Choose English, हिन्दी or తెలుగు in the app.', 'EkBill includes localized interface strings and font support for all three languages.'],
      ['Useful business tools', 'Manage inventory, suppliers, reports and activity alongside billing.', 'The app also includes invoice reminders, a recycle bin, app lock and optional biometric unlock.'],
    ],
    flowEyebrow: 'A SIMPLE DAILY FLOW', flowTitle: <>From customer<br/>to <em>paid invoice.</em></>, flowText: 'Keep the whole process close at hand: build a bill, share it, then record payment when it arrives.',
    steps: [['Add a customer', 'Keep contact details and balances together.'], ['Create and share a bill', 'Preview or share a PDF invoice with clear totals.'], ['Record the payment', 'See the remaining balance in the customer ledger.']],
    phoneSearch: 'Search customers', phoneCustomers: 'customers', phoneCaption: 'Customer list · sample app screen', tabs: ['Dashboard', 'Customers', 'Income', 'Expenses'],
    invoiceEyebrow: 'A BILL YOUR CUSTOMER CAN READ', invoiceTitle: <>Every number,<br/><em>in its place.</em></>, invoiceIntro: 'A good invoice answers the important questions quickly: what was supplied, what it cost, and what remains to pay.', invoicePoints: ['Itemized products', 'Discount and interest', 'Balance due', 'UPI payment details'], showDetails: 'Explore invoice details', hideDetails: 'Hide invoice details', invoiceExplain: 'The sample below is based on the invoice layout and fields shown in your app screenshot. Shop, customer, item and payment values are illustrative examples from the supplied sample.',
    quality: 'Quality groceries', billTo: 'BILL TO', note: 'NOTE:', thankYou: 'Thank you', date: 'Date', dueDate: 'Due', unpaid: 'UNPAID', item: 'Item', qty: 'Qty', unitPrice: 'Unit price', amount: 'Amount', subtotal: 'Subtotal', discount: 'Discount', interest: 'Interest', total: 'Total', balance: 'BALANCE DUE', payUpi: 'PAY VIA UPI', scan: 'Scan with any UPI app to pay', account: 'Account holder',
    customerEyebrow: 'CUSTOMER LEDGER', customerTitle: <>Know who’s clear<br/>and who’s <em>due.</em></>, customerIntro: 'The customer list makes outstanding balances easy to spot. Open a customer to review their bills and payment history.', customerLink: 'Explore the daily flow', customerList: 'Customers', customerSubtitle: 'Your customer list', clear: 'Clear',
    careEyebrow: 'HERE TO HELP', careTitle: <>Talk to <em>EkBill.</em></>, careText: 'Questions, feedback or a problem with the app? Send our customer care team a secure support request directly from this website.', careNote: 'Include enough detail for our team to understand and investigate your request.', name: 'Your name', email: 'Email address', topic: 'What can we help with?', topics: ['App question', 'Billing or invoice issue', 'Customer account issue', 'Feedback or suggestion', 'Other'], message: 'Message', namePlaceholder: 'Name', emailPlaceholder: 'you@example.com', messagePlaceholder: 'Tell us a little about what you need…', continueEmail: 'Open support form', contactNotice: '',
    faqEyebrow: 'GOOD TO KNOW', faqTitle: <>Questions, <em>answered.</em></>, faqIntro: 'A few useful details about using EkBill on your Android phone.', faqs: [
      ['Can I use EkBill without internet?', 'Yes. Billing data is stored locally with SQLite, so core workflows work offline. Cloud sync depends on the app’s Supabase configuration and an internet connection.'],
      ['Can I share an invoice with a customer?', 'Invoices can be previewed or exported as PDF and shared from the app. The invoice can also show a UPI QR when payment details are set up.'],
      ['Which languages are available?', 'English, Hindi and Telugu.'],
      ['How do I install the app?', 'Tap Download app to download the Android installation file. Open it on your Android device and confirm installation when prompted.'],
    ],
    ready: 'READY WHEN YOU ARE', readyTitle: <>Bring your billing<br/>into <em>one place.</em></>, readyText: 'EkBill for Android. Download the app and install it on your device.', installNote: 'On Android, open the downloaded file and confirm installation when prompted.', waiting: 'Android APK · Version 1.0.0', footer: 'Practical billing and customer account tools for everyday business.', getApp: 'Get the app',
  },
  hi: {
    nav: ['सुविधाएँ', 'कैसे काम करता है', 'बिल का नमूना', 'ग्राहक सहायता', 'गोपनीयता नीति', 'सामान्य प्रश्न'], download: 'ऐप डाउनलोड करें',
    heroEyebrow: 'व्यवसाय को आसान बनाने वाली बिलिंग', heroTitle: <>हर बिल बनाएँ<br/><em>साफ़ और आसान।</em></>, heroText: 'दुकान, रिटेल, थोक और सेवा व्यवसाय के लिए इनवॉइस बनाएँ, ग्राहक की बकाया राशि देखें और रोज़ की आय-व्यय दर्ज करें—एक ऐसे Android ऐप में जो ऑफ़लाइन भी काम करता है।', explore: 'ऐप की सुविधाएँ देखें', heroNotes: ['ऑफ़लाइन बिलिंग', 'ग्राहक बकाया', 'बिल पर UPI QR'],
    strip: ['रोज़मर्रा के काम के लिए', 'इनवॉइस', 'ग्राहक', 'आय', 'खर्च', 'इन्वेंटरी'], featureEyebrow: 'एक ऐप, ज़रूरी सुविधाएँ', featureTitle: <>विवरणों के पीछे कम समय।<br/><em>व्यवसाय के लिए ज़्यादा समय।</em></>, featureIntro: 'रोज़ के काम से शुरुआत करें। EkBill आपकी किन चीज़ों को संभालने में मदद करता है, जानने के लिए सुविधा चुनें।', featureLink: 'काम करने का तरीका देखें',
    features: [
      ['आसान और स्पष्ट इनवॉइस', 'आइटम, छूट, ब्याज और भुगतान तिथि के साथ इनवॉइस बनाएँ।', 'ग्राहक और व्यवसाय का विवरण जोड़ें, फिर इनवॉइस PDF देखें, प्रिंट करें या साझा करें। व्यवसाय के भुगतान विवरण से UPI QR जोड़ा जा सकता है।'],
      ['एक नज़र में ग्राहक खाता', 'हर ग्राहक का बिल, भुगतान और बाकी बकाया देखें।', 'इनवॉइस और भुगतान इतिहास देखने के लिए ग्राहक खोलें। भुगतान दर्ज करने पर बाकी राशि अपडेट होती है।'],
      ['आय और खर्च', 'ग्राहक भुगतान, अन्य आय और रोज़ के खर्च एक साथ रखें।', 'आय में ग्राहक भुगतान और मालिक द्वारा दर्ज की गई आय शामिल हो सकती है। खर्च अलग अनुभाग में जोड़े और देखे जा सकते हैं।'],
      ['ऑफ़लाइन काम करें', 'आपका व्यवसाय डेटा डिवाइस पर रहता है, इसलिए मुख्य बिलिंग सुविधाएँ बिना इंटरनेट चलती हैं।', 'ऐप डिवाइस पर Drift और SQLite का उपयोग करता है। Supabase कॉन्फ़िगर होने पर क्लाउड साइन-इन और सिंक उपलब्ध हैं।'],
      ['अपनी भाषा में इस्तेमाल करें', 'ऐप में अंग्रेज़ी, हिन्दी या తెలుగు चुनें।', 'EkBill में तीनों भाषाओं के लिए स्थानीयकृत इंटरफ़ेस और फ़ॉन्ट हैं।'],
      ['काम के अन्य टूल', 'बिलिंग के साथ इन्वेंटरी, सप्लायर, रिपोर्ट और गतिविधि संभालें।', 'ऐप में इनवॉइस रिमाइंडर, रीसायकल बिन, ऐप लॉक और वैकल्पिक बायोमेट्रिक अनलॉक भी हैं।'],
    ],
    flowEyebrow: 'रोज़ का आसान तरीका', flowTitle: <>ग्राहक से लेकर<br/><em>भुगतान तक।</em></>, flowText: 'पूरा काम एक ही जगह रखें: बिल बनाएँ, साझा करें और भुगतान मिलने पर दर्ज करें।', steps: [['ग्राहक जोड़ें', 'संपर्क जानकारी और बकाया साथ रखें।'], ['बिल बनाएँ और साझा करें', 'स्पष्ट कुल राशि वाला PDF देखें या साझा करें।'], ['भुगतान दर्ज करें', 'ग्राहक खाते में बची राशि देखें।']], phoneSearch: 'ग्राहक खोजें', phoneCustomers: 'ग्राहक', phoneCaption: 'ग्राहक सूची · ऐप का नमूना', tabs: ['डैशबोर्ड', 'ग्राहक', 'आय', 'खर्च'],
    invoiceEyebrow: 'ग्राहक के लिए स्पष्ट बिल', invoiceTitle: <>हर राशि,<br/><em>साफ़-साफ़।</em></>, invoiceIntro: 'अच्छा इनवॉइस तुरंत बताता है कि क्या दिया गया, उसकी कीमत क्या है और कितना भुगतान बाकी है।', invoicePoints: ['आइटम का विवरण', 'छूट और ब्याज', 'बाकी राशि', 'UPI भुगतान विवरण'], showDetails: 'इनवॉइस विवरण देखें', hideDetails: 'विवरण छिपाएँ', invoiceExplain: 'यह नमूना आपके ऐप स्क्रीनशॉट के इनवॉइस लेआउट पर आधारित है। दुकान, ग्राहक, आइटम और भुगतान की जानकारी दिए गए उदाहरण से ली गई है।', quality: 'अच्छी किराना सामग्री', billTo: 'ग्राहक', note: 'नोट:', thankYou: 'धन्यवाद', date: 'तारीख', dueDate: 'देय तिथि', unpaid: 'बकाया', item: 'आइटम', qty: 'मात्रा', unitPrice: 'प्रति इकाई मूल्य', amount: 'राशि', subtotal: 'उप-योग', discount: 'छूट', interest: 'ब्याज', total: 'कुल', balance: 'बाकी राशि', payUpi: 'UPI से भुगतान करें', scan: 'किसी भी UPI ऐप से स्कैन करें', account: 'खाताधारक',
    customerEyebrow: 'ग्राहक खाता', customerTitle: <>जानें किसका खाता<br/><em>साफ़ है, किसका बाकी।</em></>, customerIntro: 'ग्राहक सूची में बकाया राशि आसानी से देखें। बिल और भुगतान इतिहास देखने के लिए ग्राहक खोलें।', customerLink: 'रोज़ का तरीका देखें', customerList: 'ग्राहक', customerSubtitle: 'आपकी ग्राहक सूची', clear: 'बाकी नहीं',
    careEyebrow: 'हम मदद के लिए हैं', careTitle: <><em>EkBill से</em> बात करें।</>, careText: 'ऐप के बारे में सवाल, सुझाव या कोई समस्या है? इस वेबसाइट से सीधे सुरक्षित सहायता रिक्वेस्ट भेजें।', careNote: 'अपनी समस्या समझने और जांचने में मदद के लिए पर्याप्त जानकारी दें।', name: 'आपका नाम', email: 'ईमेल पता', topic: 'हम किसमें मदद करें?', topics: ['ऐप से जुड़ा सवाल', 'बिलिंग या इनवॉइस समस्या', 'ग्राहक खाते की समस्या', 'सुझाव या प्रतिक्रिया', 'अन्य'], message: 'संदेश', namePlaceholder: 'नाम', emailPlaceholder: 'बताएँ कि आपको किस चीज़ में मदद चाहिए…', continueEmail: 'सहायता फ़ॉर्म खोलें', contactNotice: '',
    faqEyebrow: 'जानने योग्य बातें', faqTitle: <><em>सवालों के जवाब।</em></>, faqIntro: 'Android पर EkBill इस्तेमाल करने की कुछ उपयोगी जानकारी।', faqs: [
      ['क्या EkBill बिना इंटरनेट चलता है?', 'हाँ। बिलिंग डेटा SQLite के साथ डिवाइस पर रहता है, इसलिए मुख्य सुविधाएँ ऑफ़लाइन काम करती हैं। क्लाउड सिंक के लिए Supabase कॉन्फ़िगरेशन और इंटरनेट कनेक्शन ज़रूरी है।'],
      ['क्या मैं ग्राहक को इनवॉइस भेज सकता हूँ?', 'ऐप से इनवॉइस का PDF प्रीव्यू, एक्सपोर्ट और साझा किया जा सकता है। भुगतान विवरण सेट होने पर इनवॉइस में UPI QR भी दिख सकता है।'],
      ['कौन सी भाषाएँ उपलब्ध हैं?', 'अंग्रेज़ी, हिन्दी और तेलुगु।'],
      ['ऐप कैसे इंस्टॉल करूँ?', 'Android ऐप डाउनलोड करें पर टैप करें। डाउनलोड की गई फ़ाइल खोलें और Android के निर्देश पर इंस्टॉलेशन की पुष्टि करें।'],
    ],
    ready: 'जब आप तैयार हों', readyTitle: <>अपनी बिलिंग को<br/><em>एक जगह रखें।</em></>, readyText: 'Android के लिए EkBill ऐप डाउनलोड करें और अपने डिवाइस पर इंस्टॉल करें।', installNote: 'Android पर डाउनलोड की गई फ़ाइल खोलें और इंस्टॉलेशन की पुष्टि करें।', waiting: 'Android APK · संस्करण 1.0.0', footer: 'रोज़मर्रा के व्यवसाय के लिए आसान बिलिंग और ग्राहक खाता टूल।', getApp: 'ऐप डाउनलोड करें',
  },
  te: {
    nav: ['ఫీచర్లు', 'ఎలా పని చేస్తుంది', 'బిల్ నమూనా', 'కస్టమర్ సహాయం', 'గోప్యతా విధానం', 'ప్రశ్నలు'], download: 'యాప్ డౌన్‌లోడ్',
    heroEyebrow: 'వ్యాపారాన్ని సులభం చేసే బిల్లింగ్', heroTitle: <>ప్రతి బిల్లును<br/><em>స్పష్టంగా, సులభంగా.</em></>, heroText: 'దుకాణాలు, రిటైల్, హోల్‌సేల్ మరియు సేవా వ్యాపారాల కోసం ఇన్‌వాయిస్‌లు సృష్టించండి, కస్టమర్ బకాయిలను చూడండి, రోజువారీ ఆదాయం మరియు ఖర్చులను నమోదు చేయండి—ఆఫ్‌లైన్‌లో కూడా పనిచేసే ఒక Android యాప్‌లో.', explore: 'యాప్‌లో ఏముందో చూడండి', heroNotes: ['ఆఫ్‌లైన్ బిల్లింగ్', 'కస్టమర్ బకాయిలు', 'బిల్లులపై UPI QR'],
    strip: ['రోజువారీ పనుల కోసం', 'ఇన్‌వాయిస్‌లు', 'కస్టమర్లు', 'ఆదాయం', 'ఖర్చులు', 'ఇన్వెంటరీ'], featureEyebrow: 'ఒక యాప్, అవసరమైనవి', featureTitle: <>వివరాల కోసం తక్కువ సమయం.<br/><em>వ్యాపారం కోసం ఎక్కువ సమయం.</em></>, featureIntro: 'రోజువారీ పనితో ప్రారంభించండి. EkBill నిర్వహించడంలో సహాయపడే అంశాలను చూడటానికి ఎంచుకోండి.', featureLink: 'ఎలా పని చేస్తుందో చూడండి',
    features: [
      ['సులభమైన ఇన్‌వాయిస్‌లు', 'వస్తువులు, డిస్కౌంట్, వడ్డీ, గడువు తేదీతో ఇన్‌వాయిస్‌లను సృష్టించండి.', 'కస్టమర్ మరియు వ్యాపార వివరాలను జోడించి, PDF ఇన్‌వాయిస్‌ను ప్రివ్యూ, ప్రింట్ లేదా షేర్ చేయండి. వ్యాపార చెల్లింపు వివరాలతో UPI QR జోడించవచ్చు.'],
      ['కస్టమర్ ఖాతా ఒక చూపులో', 'ప్రతి కస్టమర్‌కు బిల్ చేసిన మొత్తం, చెల్లించినది, ఇంకా బాకీ ఉన్నది చూడండి.', 'ఇన్‌వాయిస్‌లు, చెల్లింపు చరిత్ర కోసం కస్టమర్‌ను తెరవండి. చెల్లింపును నమోదు చేస్తే మిగిలిన బాకీ అప్‌డేట్ అవుతుంది.'],
      ['ఆదాయం & ఖర్చులు', 'కస్టమర్ చెల్లింపులు, ఇతర ఆదాయం, రోజువారీ ఖర్చులను ఒకచోట ఉంచండి.', 'ఆదాయంలో కస్టమర్ చెల్లింపులు మరియు యజమాని నమోదు చేసిన ఆదాయం ఉండవచ్చు. ఖర్చులను ప్రత్యేక విభాగంలో జోడించి చూడవచ్చు.'],
      ['ఆఫ్‌లైన్‌లో పని చేయండి', 'వ్యాపార రికార్డులు మీ పరికరంలోనే ఉంటాయి, కాబట్టి ముఖ్యమైన బిల్లింగ్ ఇంటర్నెట్ లేకుండానే పనిచేస్తుంది.', 'యాప్ పరికరంలో Drift మరియు SQLite ఉపయోగిస్తుంది. Supabase సెటప్ ఉన్నప్పుడు క్లౌడ్ సైన్-ఇన్, సింక్ అందుబాటులో ఉంటాయి.'],
      ['మీ భాషలో వాడండి', 'యాప్‌లో English, हिन्दी లేదా తెలుగు ఎంచుకోండి.', 'EkBill ఈ మూడు భాషలకు స్థానికీకరించిన ఇంటర్‌ఫేస్, ఫాంట్‌లను కలిగి ఉంది.'],
      ['ఉపయోగకరమైన వ్యాపార సాధనాలు', 'బిల్లింగ్‌తో పాటు ఇన్వెంటరీ, సరఫరాదారులు, రిపోర్టులు, కార్యకలాపాలను నిర్వహించండి.', 'యాప్‌లో ఇన్‌వాయిస్ రిమైండర్‌లు, రీసైకిల్ బిన్, యాప్ లాక్, ఐచ్ఛిక బయోమెట్రిక్ అన్‌లాక్ కూడా ఉన్నాయి.'],
    ],
    flowEyebrow: 'సులభమైన రోజువారీ విధానం', flowTitle: <>కస్టమర్ నుంచి<br/><em>చెల్లింపు వరకు.</em></>, flowText: 'పూర్తి ప్రక్రియను దగ్గరగా ఉంచండి: బిల్ తయారు చేసి, షేర్ చేసి, చెల్లింపు వచ్చినప్పుడు నమోదు చేయండి.', steps: [['కస్టమర్‌ను జోడించండి', 'సంప్రదింపు వివరాలు, బకాయిలను కలిపి ఉంచండి.'], ['బిల్ తయారు చేసి షేర్ చేయండి', 'స్పష్టమైన మొత్తాలతో PDF ఇన్‌వాయిస్‌ను ప్రివ్యూ లేదా షేర్ చేయండి.'], ['చెల్లింపును నమోదు చేయండి', 'కస్టమర్ ఖాతాలో మిగిలిన మొత్తాన్ని చూడండి.']], phoneSearch: 'కస్టమర్లను వెతకండి', phoneCustomers: 'కస్టమర్లు', phoneCaption: 'కస్టమర్ జాబితా · యాప్ నమూనా', tabs: ['డాష్‌బోర్డ్', 'కస్టమర్లు', 'ఆదాయం', 'ఖర్చులు'],
    invoiceEyebrow: 'కస్టమర్‌కు అర్థమయ్యే బిల్', invoiceTitle: <>ప్రతి మొత్తం,<br/><em>స్పష్టంగా.</em></>, invoiceIntro: 'మంచి ఇన్‌వాయిస్‌లో ఏమి ఇచ్చారు, దాని ధర ఎంత, ఇంకా ఎంత చెల్లించాలో వెంటనే తెలుస్తుంది.', invoicePoints: ['వస్తువుల వివరాలు', 'డిస్కౌంట్ & వడ్డీ', 'బాకీ మొత్తం', 'UPI చెల్లింపు వివరాలు'], showDetails: 'ఇన్‌వాయిస్ వివరాలు చూడండి', hideDetails: 'వివరాలు దాచండి', invoiceExplain: 'ఈ నమూనా మీ యాప్ స్క్రీన్‌షాట్‌లోని ఇన్‌వాయిస్ రూపకల్పన ఆధారంగా ఉంది. దుకాణం, కస్టమర్, వస్తువులు, చెల్లింపు వివరాలు అందించిన నమూనా నుంచి తీసుకున్నవి.', quality: 'నాణ్యమైన కిరాణా సరుకులు', billTo: 'వీరికి బిల్', note: 'గమనిక:', thankYou: 'ధన్యవాదాలు', date: 'తేదీ', dueDate: 'గడువు తేదీ', unpaid: 'చెల్లించలేదు', item: 'వస్తువు', qty: 'పరిమాణం', unitPrice: 'యూనిట్ ధర', amount: 'మొత్తం', subtotal: 'ఉపమొత్తం', discount: 'డిస్కౌంట్', interest: 'వడ్డీ', total: 'మొత్తం', balance: 'చెల్లించాల్సిన బాకీ', payUpi: 'UPI ద్వారా చెల్లించండి', scan: 'ఏదైనా UPI యాప్‌తో స్కాన్ చేయండి', account: 'ఖాతాదారు',
    customerEyebrow: 'కస్టమర్ ఖాతా', customerTitle: <>ఎవరి ఖాతా క్లియర్,<br/><em>ఎవరిది బాకీ తెలుసుకోండి.</em></>, customerIntro: 'కస్టమర్ జాబితాలో బకాయిలను సులభంగా గుర్తించండి. బిల్లులు, చెల్లింపు చరిత్రను చూడటానికి కస్టమర్‌ను తెరవండి.', customerLink: 'రోజువారీ విధానం చూడండి', customerList: 'కస్టమర్లు', customerSubtitle: 'మీ కస్టమర్ జాబితా', clear: 'బాకీ లేదు',
    careEyebrow: 'సహాయం కోసం మేమున్నాం', careTitle: <><em>EkBill‌తో</em> మాట్లాడండి.</>, careText: 'యాప్ గురించి ప్రశ్నలు, సూచనలు లేదా సమస్య ఉందా? మా కస్టమర్ సహాయ బృందానికి సందేశం పంపండి. మా ఇమెయిల్ చిరునామాకు సిద్ధంగా ఉన్న మెయిల్ మీ ఇమెయిల్ యాప్‌లో తెరుచుకుంటుంది.', careNote: 'మెయిల్ పంపడానికి మీ ఇమెయిల్ యాప్‌లో నిర్ధారించాలి. మీ అనుమతి లేకుండా ఏదీ పంపబడదు.', name: 'మీ పేరు', email: 'ఇమెయిల్ చిరునామా', topic: 'మేము ఎలా సహాయం చేయగలం?', topics: ['యాప్ గురించి ప్రశ్న', 'బిల్లింగ్ లేదా ఇన్‌వాయిస్ సమస్య', 'కస్టమర్ ఖాతా సమస్య', 'సూచన లేదా అభిప్రాయం', 'ఇతర'], message: 'సందేశం', namePlaceholder: 'పేరు', emailPlaceholder: 'you@example.com', messagePlaceholder: 'మీకు ఏ సహాయం కావాలో వివరించండి…', continueEmail: 'ఇమెయిల్‌కు కొనసాగండి', contactNotice: 'మీ ఇమెయిల్ యాప్ సిద్ధంగా ఉన్న సందేశంతో తెరుచుకుంటుంది. EkBill సహాయానికి పంపడానికి సందేశాన్ని చూసి Send నొక్కండి.',
    faqEyebrow: 'తెలుసుకోవాల్సినవి', faqTitle: <><em>ప్రశ్నలకు సమాధానాలు.</em></>, faqIntro: 'Androidలో EkBill వాడకానికి కొన్ని ఉపయోగకరమైన వివరాలు.', faqs: [
      ['EkBill ఇంటర్నెట్ లేకుండా పనిచేస్తుందా?', 'అవును. బిల్లింగ్ డేటా SQLiteతో పరికరంలోనే ఉంటుంది, కాబట్టి ముఖ్యమైన పనులు ఆఫ్‌లైన్‌లో పనిచేస్తాయి. క్లౌడ్ సింక్‌కు Supabase సెటప్, ఇంటర్నెట్ అవసరం.'],
      ['కస్టమర్‌కు ఇన్‌వాయిస్ షేర్ చేయవచ్చా?', 'యాప్ నుంచి ఇన్‌వాయిస్‌ను ప్రివ్యూ, PDFగా ఎగుమతి చేసి షేర్ చేయవచ్చు. చెల్లింపు వివరాలు సెటప్ చేసినప్పుడు UPI QR కూడా చూపవచ్చు.'],
      ['ఏ భాషలు అందుబాటులో ఉన్నాయి?', 'English, Hindi మరియు Telugu.'],
      ['యాప్‌ను ఎలా ఇన్‌స్టాల్ చేయాలి?', 'యాప్ డౌన్‌లోడ్ నొక్కండి. డౌన్‌లోడ్ చేసిన ఫైల్‌ను Androidలో తెరిచి, సూచించినప్పుడు ఇన్‌స్టాలేషన్‌ను నిర్ధారించండి.'],
    ],
    ready: 'మీరు సిద్ధమైనప్పుడు', readyTitle: <>మీ బిల్లింగ్‌ను<br/><em>ఒకచోట ఉంచండి.</em></>, readyText: 'Android కోసం EkBill యాప్‌ను డౌన్‌లోడ్ చేసి మీ పరికరంలో ఇన్‌స్టాల్ చేయండి.', installNote: 'Androidలో డౌన్‌లోడ్ చేసిన ఫైల్‌ను తెరిచి ఇన్‌స్టాలేషన్‌ను నిర్ధారించండి.', waiting: 'Android APK · వెర్షన్ 1.0.0', footer: 'రోజువారీ వ్యాపారం కోసం సులభమైన బిల్లింగ్ మరియు కస్టమర్ ఖాతా సాధనాలు.', getApp: 'యాప్ పొందండి',
  },
};
const customers = [
  ['A', 'Aadesh Jain', '7972000826', '₹8,021'], ['A', 'Abdur Rahman', '8179799588', ''],
  ['A', 'Ananya Pandey', '8653256899', '₹2,580'], ['K', 'Khaja Hussain', '9080705060', ''],
  ['R', 'Ramesh kumar', '9876543210', '₹1,500'], ['S', 'Suraj', '9638692558', ''],
];
const supportCopy = {
  en: {
    title: 'Contact EkBill support', intro: 'Tell us what happened and our support team will receive your request securely.', name: 'Full name', email: 'Email address', category: 'Issue category', subject: 'Subject', description: 'Detailed description', namePlaceholder: 'Your name', emailPlaceholder: 'you@example.com', subjectPlaceholder: 'Briefly describe the issue', descriptionPlaceholder: 'Include the steps, device, and any details that may help us understand the issue.', submit: 'Submit support request', cancel: 'Cancel', close: 'Close', submitting: 'Submitting…', successTitle: 'Your support request was submitted', successText: 'Our support team received your request. Keep this ticket ID for reference.', ticket: 'Ticket ID:', emailNote: 'A confirmation email may be sent if email delivery is configured.', error: 'We could not submit your request. Please try again later.', categories: [['account_login', 'Account & Login'], ['app_issues_bugs', 'App Issues / Bugs'], ['data_sync', 'Data Sync'], ['invoice_billing', 'Invoice / Billing'], ['feature_request', 'Feature Request'], ['security_privacy', 'Security & Privacy'], ['general_support', 'General Support'], ['other', 'Other']], choose: 'Choose a category', maxDescription: 'Maximum 5,000 characters.',
  },
  hi: {
    title: 'EkBill सहायता से संपर्क करें', intro: 'अपनी समस्या बताएं। आपकी सहायता रिक्वेस्ट सुरक्षित रूप से हमारी टीम तक पहुंचेगी।', name: 'पूरा नाम', email: 'ईमेल पता', category: 'समस्या की श्रेणी', subject: 'विषय', description: 'समस्या का विवरण', namePlaceholder: 'आपका नाम', emailPlaceholder: 'you@example.com', subjectPlaceholder: 'समस्या संक्षेप में लिखें', descriptionPlaceholder: 'समस्या समझने में मदद के लिए चरण, डिवाइस और अन्य जानकारी लिखें।', submit: 'सहायता रिक्वेस्ट भेजें', cancel: 'रद्द करें', close: 'बंद करें', submitting: 'भेजा जा रहा है…', successTitle: 'आपकी सहायता रिक्वेस्ट भेज दी गई', successText: 'हमारी सहायता टीम को आपकी रिक्वेस्ट मिल गई है। इस टिकट आईडी को सुरक्षित रखें।', ticket: 'टिकट आईडी:', emailNote: 'ईमेल सुविधा कॉन्फ़िगर होने पर पुष्टि ईमेल भेजा जा सकता है।', error: 'रिक्वेस्ट भेजी नहीं जा सकी। कृपया बाद में फिर कोशिश करें।', categories: [['account_login', 'खाता और साइन-इन'], ['app_issues_bugs', 'ऐप समस्या / बग'], ['data_sync', 'डेटा सिंक'], ['invoice_billing', 'इनवॉइस / बिलिंग'], ['feature_request', 'फीचर रिक्वेस्ट'], ['security_privacy', 'सुरक्षा और गोपनीयता'], ['general_support', 'सामान्य सहायता'], ['other', 'अन्य']], choose: 'श्रेणी चुनें', maxDescription: 'अधिकतम 5,000 अक्षर।',
  },
  te: {
    title: 'EkBill సహాయాన్ని సంప్రదించండి', intro: 'మీ సమస్యను వివరించండి. మీ సహాయ అభ్యర్థన మా బృందానికి సురక్షితంగా చేరుతుంది.', name: 'పూర్తి పేరు', email: 'ఇమెయిల్ చిరునామా', category: 'సమస్య వర్గం', subject: 'విషయం', description: 'సమస్య వివరాలు', namePlaceholder: 'మీ పేరు', emailPlaceholder: 'you@example.com', subjectPlaceholder: 'సమస్యను సంక్షిప్తంగా రాయండి', descriptionPlaceholder: 'సమస్యను అర్థం చేసుకోవడానికి దశలు, పరికరం మరియు ఇతర వివరాలను ఇవ్వండి.', submit: 'సహాయ అభ్యర్థన పంపండి', cancel: 'రద్దు', close: 'మూసివేయండి', submitting: 'పంపుతోంది…', successTitle: 'మీ సహాయ అభ్యర్థన పంపబడింది', successText: 'మా సహాయ బృందానికి మీ అభ్యర్థన అందింది. ఈ టికెట్ IDని భద్రపరచండి.', ticket: 'టికెట్ ID:', emailNote: 'ఇమెయిల్ డెలివరీ కాన్ఫిగర్ చేసి ఉంటే నిర్ధారణ ఇమెయిల్ పంపబడవచ్చు.', error: 'మీ అభ్యర్థనను పంపలేకపోయాం. దయచేసి తర్వాత మళ్లీ ప్రయత్నించండి.', categories: [['account_login', 'ఖాతా & సైన్-ఇన్'], ['app_issues_bugs', 'యాప్ సమస్య / బగ్'], ['data_sync', 'డేటా సింక్'], ['invoice_billing', 'ఇన్‌వాయిస్ / బిల్లింగ్'], ['feature_request', 'ఫీచర్ అభ్యర్థన'], ['security_privacy', 'భద్రత & గోప్యత'], ['general_support', 'సాధారణ సహాయం'], ['other', 'ఇతర']], choose: 'వర్గాన్ని ఎంచుకోండి', maxDescription: 'గరిష్టంగా 5,000 అక్షరాలు.',
  },
};

function SupportTicketDialog({ lang, onClose }) {
  const copy = supportCopy[lang] || supportCopy.en;
  const submissionKey = useRef(globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`);
  const [form, setForm] = useState({ name: '', email: '', category: '', subject: '', description: '' });
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [ticketNumber, setTicketNumber] = useState('');

  useEffect(() => {
    function closeOnEscape(event) { if (event.key === 'Escape' && status !== 'submitting') onClose(); }
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [onClose, status]);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    if (status === 'submitting') return;
    setStatus('submitting');
    setError('');
    try {
      const response = await fetch(`${supabaseUrl}/functions/v1/submit-support-ticket`, {
        method: 'POST',
        headers: { apikey: supabaseAnonKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, submissionKey: submissionKey.current }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success !== true || !result.ticketNumber) throw new Error(result.error || copy.error);
      setTicketNumber(result.ticketNumber);
      setStatus('success');
    } catch (_) {
      setStatus('error');
      setError(copy.error);
    }
  }

  return <div className="support-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && status !== 'submitting') onClose(); }}>
    <section className="support-modal" role="dialog" aria-modal="true" aria-labelledby="support-dialog-title">
      <button className="support-modal-close" type="button" aria-label={copy.close} onClick={onClose} disabled={status === 'submitting'}>×</button>
      {status === 'success' ? <div className="support-success"><div className="support-success-icon">✓</div><h2 id="support-dialog-title">{copy.successTitle}</h2><p>{copy.successText}</p><p className="support-ticket-number"><span>{copy.ticket}</span> <strong>{ticketNumber}</strong></p><p className="support-email-note">{copy.emailNote}</p><button className="button button-primary" type="button" onClick={onClose}>{copy.close}</button></div> : <>
        <div className="support-modal-heading"><div className="eyebrow"><i/> EkBill support</div><h2 id="support-dialog-title">{copy.title}</h2><p>{copy.intro}</p></div>
        <form className="support-ticket-form" onSubmit={submit}>
          <label>{copy.name}<input name="name" value={form.name} onChange={updateField} required maxLength={100} autoComplete="name" placeholder={copy.namePlaceholder}/></label>
          <label>{copy.email}<input name="email" type="email" value={form.email} onChange={updateField} required maxLength={254} autoComplete="email" placeholder={copy.emailPlaceholder}/></label>
          <label>{copy.category}<select name="category" value={form.category} onChange={updateField} required><option value="">{copy.choose}</option>{copy.categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label>{copy.subject}<input name="subject" value={form.subject} onChange={updateField} required maxLength={200} placeholder={copy.subjectPlaceholder}/></label>
          <label className="support-ticket-wide">{copy.description}<textarea name="description" value={form.description} onChange={updateField} required maxLength={5000} rows={6} placeholder={copy.descriptionPlaceholder}/><small>{copy.maxDescription}</small></label>
          {error && <p className="support-form-error" role="alert">{error}</p>}
          <div className="support-modal-actions"><button className="button button-outline" type="button" onClick={onClose} disabled={status === 'submitting'}>{copy.cancel}</button><button className="button button-primary" type="submit" disabled={status === 'submitting'}>{status === 'submitting' ? copy.submitting : copy.submit}</button></div>
        </form>
      </>}
    </section>
  </div>;
}

function DownloadLink({ label, className = 'button button-primary' }) { return <a className={className} href={apkFile} download="EkBill.apk" onClick={() => trackDownloadClick(label, apkFile)}><span>↓</span> {label}</a>; }

function WebsiteLanguageControl({ lang, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const close = event => { if (ref.current && !ref.current.contains(event.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('touchstart', close);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('touchstart', close); };
  }, []);
  return <div className="language-control" ref={ref}>
    <button className="language-trigger" type="button" aria-label="Choose website language" aria-haspopup="listbox" aria-expanded={open} onClick={()=>setOpen(!open)}><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg><span>{lang==='en'?'English':lang==='hi'?'हिन्दी':'తెలుగు'}</span><svg className="language-caret" aria-hidden="true" viewBox="0 0 12 12"><path d="m2 4 4 4 4-4"/></svg></button>
    {open&&<div className="language-popover" role="listbox" aria-label="Website language"><div className="language-popover-title">{lang==='en'?'Website language':lang==='hi'?'वेबसाइट की भाषा':'వెబ్‌సైట్ భాష'}</div>{[['en','English','EN'],['hi','हिन्दी','HI'],['te','తెలుగు','TE']].map(([code,label,short])=><button type="button" role="option" aria-selected={lang===code} className={lang===code?'language-option selected':'language-option'} key={code} onClick={()=>{onChange(code);setOpen(false);}}><span className="language-option-name"><b>{label}</b><small>{short}</small></span><span className="language-check">{lang===code?'✓':''}</span></button>)}</div>}
  </div>;
}

const deleteContent = {
  en: { title: 'Delete your EkBill account', eyebrow: 'ACCOUNT & DATA DELETION', heading: <>Delete your <em>EkBill account.</em></>, intro: 'Use this page if you no longer have the app installed. For your protection, EkBill verifies that you control the account before deletion can be requested.', deletedTitle: 'What will be deleted', deleted1: 'When deletion is confirmed by the backend, EkBill permanently removes the verified account login and its associated cloud data: businesses and workspaces, customers and contacts, invoices and line items, payments, income and expense records, receipts, and sync records.', deleted2: 'Deletion is permanent and cannot be undone. The current deletion implementation does not retain these cloud records. Data that exists only on a device is not reachable from this website; remove the app or its local data on each device separately.', deleted3: 'Before publishing a different legal-retention statement, ensure any legally required retention process is implemented separately and described in the privacy policy.', howTitle: 'How it works', step1: 'Request a one-time secure verification link using your EkBill email address.', step2: 'Open the link to verify ownership of your own account.', step3: <>Review the warning, type <code>DELETE</code>, and confirm. The backend processes deletion in that confirmed request and this page only reports success after it receives the backend confirmation.</>, processing: <><strong>Processing time:</strong> after account verification and confirmation, the current backend processes the deletion synchronously. Keep this page open until it reports the result. If it reports an error, deletion is not confirmed.</>, requestTitle: 'Secure deletion request', loading: 'Checking secure verification status…', config: 'The secure online request form is not configured yet. Please use the in-app deletion option or contact EkBill support.', sessionError: 'We could not verify your verification session. Request a new secure verification link and try again.', verified: 'Your account ownership has been verified. Review the deletion warning before continuing.', ready: 'Enter the email address used for EkBill. We will send a one-time secure verification link.', sending: 'Sending your secure verification link…', verifyFailed: 'We could not start verification. Check the email address and try again, or contact support.', linkSent: 'If this email belongs to an existing EkBill account, a one-time secure verification link has been sent. Open it on this device to continue. No deletion has been requested or completed yet.', deleting: 'Deleting the verified account and its associated cloud data… Do not close this page.', deleteFailed: 'Deletion was not confirmed. Your account may still be available; do not submit again until you contact support or sign in to check.', success: 'Deletion is confirmed. The verified EkBill account and associated cloud data were permanently deleted. Data stored only on other devices is not remotely accessible and must be removed from those devices separately.', emailLabel: 'Email used for your EkBill account', emailPlaceholder: 'you@example.com', wait: 'Please wait…', resend: 'Send a new secure verification link', send: 'Send secure verification link', verifiedAccount: 'Verified account:', signedIn: 'signed-in EkBill account', confirmLabel: 'Type DELETE to enable account deletion', understand: 'I understand this permanently deletes the verified EkBill account and the cloud data described above.', cancel: 'Cancel', cancelled: 'Deletion cancelled. Nothing was deleted.', deletingButton: 'Deleting…', deleteButton: 'Delete verified account', help: 'Need help with an account deletion request? Contact', back: 'Back to website', footer: 'Account deletion and privacy support.', privacyLink: 'Privacy policy' },
  hi: { title: 'EkBill खाता हटाएं', eyebrow: 'खाता और डेटा हटाना', heading: <>अपना <em>EkBill खाता हटाएं।</em></>, intro: 'अगर आपके फ़ोन में ऐप इंस्टॉल नहीं है तो इस पेज का उपयोग करें। आपकी सुरक्षा के लिए अनुरोध से पहले EkBill आपके खाते का स्वामित्व सत्यापित करता है।', deletedTitle: 'क्या हटाया जाएगा', deleted1: 'बैकएंड पुष्टि के बाद EkBill सत्यापित खाते का लॉगिन और उससे जुड़ा क्लाउड डेटा स्थायी रूप से हटाता है: व्यवसाय, ग्राहक, इनवॉइस, आइटम, भुगतान, आय-व्यय, रसीदें और सिंक रिकॉर्ड।', deleted2: 'हटाना स्थायी है और इसे वापस नहीं किया जा सकता। इस प्रक्रिया में ये क्लाउड रिकॉर्ड सुरक्षित नहीं रखे जाते। केवल डिवाइस पर मौजूद डेटा इस वेबसाइट से नहीं हटाया जा सकता; हर डिवाइस से ऐप या उसका स्थानीय डेटा अलग से हटाएं।', deleted3: 'किसी अलग कानूनी प्रतिधारण नीति को प्रकाशित करने से पहले सुनिश्चित करें कि वह प्रक्रिया लागू है और गोपनीयता नीति में लिखी गई है।', howTitle: 'यह कैसे काम करता है', step1: 'अपने EkBill ईमेल पते से एक बार उपयोग होने वाला सुरक्षित सत्यापन लिंक मांगें।', step2: 'अपने खाते का सत्यापित सत्र शुरू करने के लिए लिंक खोलें।', step3: <>चेतावनी पढ़ें, <code>DELETE</code> लिखें और पुष्टि करें। यह पेज तभी सफलता दिखाता है जब बैकएंड पुष्टि करता है।</>, processing: <><strong>प्रक्रिया का समय:</strong> सत्यापन और पुष्टि के बाद मौजूदा बैकएंड हटाने की प्रक्रिया उसी अनुरोध में करता है। परिणाम आने तक पेज खुला रखें। त्रुटि आने पर हटाना पुष्टि नहीं हुआ है।</>, requestTitle: 'सुरक्षित हटाने का अनुरोध', loading: 'सुरक्षित साइन-इन स्थिति जांची जा रही है…', config: 'सुरक्षित ऑनलाइन अनुरोध फ़ॉर्म अभी कॉन्फ़िगर नहीं है। ऐप में हटाने का विकल्प इस्तेमाल करें या EkBill सहायता से संपर्क करें।', sessionError: 'सत्यापन सत्र सत्यापित नहीं हो सका। नया सुरक्षित सत्यापन लिंक मांगकर फिर कोशिश करें।', verified: 'आपके खाते का स्वामित्व सत्यापित है। आगे बढ़ने से पहले हटाने की चेतावनी पढ़ें।', ready: 'EkBill खाते का ईमेल पता डालें। हम एक बार उपयोग होने वाला सुरक्षित सत्यापन लिंक भेजेंगे।', sending: 'सुरक्षित सत्यापन लिंक भेजा जा रहा है…', verifyFailed: 'सत्यापन शुरू नहीं हो सका। ईमेल पता जांचें और फिर कोशिश करें या सहायता से संपर्क करें।', linkSent: 'अगर यह ईमेल किसी मौजूदा EkBill खाते का है, तो सुरक्षित सत्यापन लिंक भेज दिया गया है। आगे बढ़ने के लिए इसे इसी डिवाइस पर खोलें। अभी कोई हटाने का अनुरोध या पुष्टि नहीं हुई है।', deleting: 'सत्यापित खाता और उससे जुड़ा क्लाउड डेटा हटाया जा रहा है… यह पेज बंद न करें।', deleteFailed: 'हटाने की पुष्टि नहीं हुई। आपका खाता अभी उपलब्ध हो सकता है; सहायता से संपर्क या दोबारा साइन-इन करने से पहले फिर सबमिट न करें।', success: 'हटाने की पुष्टि हो गई। सत्यापित EkBill खाता और उससे जुड़ा क्लाउड डेटा स्थायी रूप से हटा दिया गया। केवल दूसरे डिवाइस पर मौजूद डेटा इस वेबसाइट से नहीं हटाया जा सकता।', emailLabel: 'EkBill खाते का ईमेल', emailPlaceholder: 'you@example.com', wait: 'कृपया प्रतीक्षा करें…', resend: 'नया सुरक्षित लिंक भेजें', send: 'सुरक्षित सत्यापन लिंक भेजें', verifiedAccount: 'सत्यापित खाता:', signedIn: 'साइन-इन EkBill खाता', confirmLabel: 'खाता हटाने के लिए DELETE लिखें', understand: 'मैं समझता/समझती हूँ कि इससे सत्यापित EkBill खाता और ऊपर बताया गया क्लाउड डेटा स्थायी रूप से हट जाएगा।', cancel: 'रद्द करें', cancelled: 'हटाना रद्द किया गया। कुछ भी नहीं हटाया गया।', deletingButton: 'हटाया जा रहा है…', deleteButton: 'सत्यापित खाता हटाएं', help: 'खाता हटाने में सहायता चाहिए? संपर्क करें', back: 'वेबसाइट पर वापस जाएं', footer: 'खाता हटाने और गोपनीयता सहायता।', privacyLink: 'गोपनीयता नीति' },
  te: { title: 'EkBill ఖాతాను తొలగించండి', eyebrow: 'ఖాతా మరియు డేటా తొలగింపు', heading: <>మీ <em>EkBill ఖాతాను తొలగించండి.</em></>, intro: 'యాప్ ఇన్‌స్టాల్ చేయకపోతే ఈ పేజీని ఉపయోగించండి. మీ భద్రత కోసం తొలగింపు అభ్యర్థనకు ముందు EkBill ఖాతా యాజమాన్యాన్ని ధృవీకరిస్తుంది.', deletedTitle: 'తొలగించబడే డేటా', deleted1: 'బ్యాకెండ్ నిర్ధారించిన తర్వాత EkBill ధృవీకరించిన ఖాతా లాగిన్ మరియు దానికి సంబంధించిన క్లౌడ్ డేటాను శాశ్వతంగా తొలగిస్తుంది: వ్యాపారాలు, కస్టమర్లు, ఇన్‌వాయిస్‌లు, చెల్లింపులు, ఆదాయం-ఖర్చులు, రసీదులు మరియు సింక్ రికార్డులు.', deleted2: 'తొలగింపు శాశ్వతం, తిరిగి మార్చలేరు. ఈ క్లౌడ్ రికార్డులు ప్రస్తుత ప్రక్రియలో నిల్వ చేయబడవు. పరికరంలో మాత్రమే ఉన్న డేటాను ఈ వెబ్‌సైట్ తొలగించలదు; ప్రతి పరికరంలోని యాప్ లేదా స్థానిక డేటాను విడిగా తొలగించండి.', deleted3: 'వేరే చట్టపరమైన నిల్వ విధానాన్ని ప్రచురించే ముందు అది అమలులో ఉందని, గోప్యతా విధానంలో వివరించబడిందని నిర్ధారించండి.', howTitle: 'ఇది ఎలా పనిచేస్తుంది', step1: 'మీ EkBill ఇమెయిల్‌తో ఒకసారి ఉపయోగించే సురక్షిత ధృవీకరణ లింక్‌ను అభ్యర్థించండి.', step2: 'మీ ఖాతా కోసం ధృవీకరించిన సెషన్‌ను ప్రారంభించడానికి లింక్‌ను తెరవండి.', step3: <>హెచ్చరికను చదివి <code>DELETE</code> అని టైప్ చేసి నిర్ధారించండి. బ్యాకెండ్ నిర్ధారించిన తర్వాత మాత్రమే ఈ పేజీ విజయాన్ని చూపుతుంది.</>, processing: <><strong>ప్రాసెసింగ్ సమయం:</strong> ఖాతా ధృవీకరణ మరియు నిర్ధారణ తర్వాత ప్రస్తుత బ్యాకెండ్ అదే అభ్యర్థనలో తొలగింపును పూర్తి చేస్తుంది. ఫలితం వచ్చే వరకు పేజీని మూసివేయకండి. లోపం వస్తే తొలగింపు నిర్ధారించబడలేదు.</>, requestTitle: 'సురక్షిత తొలగింపు అభ్యర్థన', loading: 'సురక్షిత సైన్-ఇన్ స్థితిని తనిఖీ చేస్తోంది…', config: 'సురక్షిత ఆన్‌లైన్ అభ్యర్థన ఫారమ్ ఇంకా కాన్ఫిగర్ కాలేదు. యాప్‌లోని తొలగింపు ఎంపికను ఉపయోగించండి లేదా EkBill సహాయాన్ని సంప్రదించండి.', sessionError: 'ధృవీకరణ సెషన్‌ను ధృవీకరించలేకపోయాం. కొత్త సురక్షిత ధృవీకరణ లింక్‌ను అభ్యర్థించి మళ్లీ ప్రయత్నించండి.', verified: 'మీ ఖాతా యాజమాన్యం ధృవీకరించబడింది. కొనసాగించే ముందు హెచ్చరికను చదవండి.', ready: 'EkBill ఖాతాతో ఉపయోగించిన ఇమెయిల్‌ను నమోదు చేయండి. మేము ఒకసారి ఉపయోగించే సురక్షిత ధృవీకరణ లింక్ పంపుతాము.', sending: 'సురక్షిత ధృవీకరణ లింక్ పంపుతోంది…', verifyFailed: 'ధృవీకరణ ప్రారంభించలేకపోయాం. ఇమెయిల్‌ను తనిఖీ చేసి మళ్లీ ప్రయత్నించండి లేదా సహాయాన్ని సంప్రదించండి.', linkSent: 'ఈ ఇమెయిల్ ఇప్పటికే ఉన్న EkBill ఖాతాకు చెందినదైతే, సురక్షిత ధృవీకరణ లింక్ పంపబడింది. కొనసాగడానికి అదే పరికరంలో లింక్‌ను తెరవండి. ఇంకా తొలగింపు అభ్యర్థన లేదా నిర్ధారణ జరగలేదు.', deleting: 'ధృవీకరించిన ఖాతా మరియు దాని క్లౌడ్ డేటాను తొలగిస్తోంది… ఈ పేజీని మూసివేయకండి.', deleteFailed: 'తొలగింపు నిర్ధారించబడలేదు. మీ ఖాతా ఇంకా అందుబాటులో ఉండవచ్చు; సహాయాన్ని సంప్రదించే లేదా మళ్లీ సైన్-ఇన్ చేసే వరకు తిరిగి సమర్పించవద్దు.', success: 'తొలగింపు నిర్ధారించబడింది. ధృవీకరించిన EkBill ఖాతా మరియు దాని క్లౌడ్ డేటా శాశ్వతంగా తొలగించబడ్డాయి. ఇతర పరికరాల్లో మాత్రమే ఉన్న డేటాను ఈ వెబ్‌సైట్ తొలగించలదు.', emailLabel: 'EkBill ఖాతా ఇమెయిల్', emailPlaceholder: 'you@example.com', wait: 'దయచేసి వేచి ఉండండి…', resend: 'కొత్త సురక్షిత లింక్ పంపండి', send: 'సురక్షిత ధృవీకరణ లింక్ పంపండి', verifiedAccount: 'ధృవీకరించిన ఖాతా:', signedIn: 'సైన్-ఇన్ చేసిన EkBill ఖాతా', confirmLabel: 'ఖాతా తొలగింపును ప్రారంభించడానికి DELETE టైప్ చేయండి', understand: 'ఇది ధృవీకరించిన EkBill ఖాతా మరియు పైన తెలిపిన క్లౌడ్ డేటాను శాశ్వతంగా తొలగిస్తుందని అర్థం చేసుకున్నాను.', cancel: 'రద్దు', cancelled: 'తొలగింపు రద్దు చేయబడింది. ఏదీ తొలగించలేదు.', deletingButton: 'తొలగిస్తోంది…', deleteButton: 'ధృవీకరించిన ఖాతాను తొలగించండి', help: 'ఖాతా తొలగింపులో సహాయం కావాలా? సంప్రదించండి', back: 'వెబ్‌సైట్‌కు తిరిగి', footer: 'ఖాతా తొలగింపు మరియు గోప్యతా సహాయం.', privacyLink: 'గోప్యతా విధానం' },
};

function DeleteAccountPage() {
  const [lang, setLang] = useState(() => { const saved = localStorage.getItem('onebill-site-language'); return ['en', 'hi', 'te'].includes(saved) ? saved : 'en'; });
  const [session, setSession] = useState(null);
  const [verificationActive, setVerificationActive] = useState(false);
  const [email, setEmail] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState(() => deleteContent.en.loading);
  const [submitting, setSubmitting] = useState(false);
  const [requested, setRequested] = useState(() => localStorage.getItem('onebill-delete-request-started') === 'true');
  const copy = deleteContent[lang] || deleteContent.en;
  const copyRef = useRef(copy);
  copyRef.current = copy;
  function changeDeleteLanguage(value) { setLang(value); localStorage.setItem('onebill-site-language', value); }

  useEffect(() => {
    document.documentElement.lang = lang;
    setPageSEO({ title: copy.title, description: copy.intro, path: '/delete-account', schema: { '@context': 'https://schema.org', '@type': 'WebPage', name: copy.title, url: `${siteUrl}/delete-account`, description: copy.intro, inLanguage: lang === 'hi' ? 'hi-IN' : lang === 'te' ? 'te-IN' : 'en-IN' } });
    if (status === 'loading') setMessage(copy.loading);
    if (status === 'ready') setMessage(copy.ready);
    if (status === 'verified') setMessage(copy.verified);
  }, [lang]);
  useEffect(() => {
    let active = true;
    let subscription;
    // A Supabase session can remain in browser storage after the email link
    // was used. It must not by itself unlock account deletion on a later page
    // visit. Only a fresh callback from the one-time email link does that.
    const callbackUrl = `${window.location.search}${window.location.hash}`;
    const hasVerificationCallback = /(?:[?&#](?:code|access_token|refresh_token)=)/i.test(callbackUrl);
    loadSupabaseClient().then(async (client) => {
      if (!active) return;
      if (!client) { setStatus('configuration-error'); setMessage(copyRef.current.config); return; }
      const sessionResult = await client.auth.getSession();
      if (!active) return;
      if (sessionResult.error) { setStatus('error'); setMessage(copyRef.current.sessionError); return; }
      if (sessionResult.data.session && hasVerificationCallback) {
        setSession(sessionResult.data.session); setVerificationActive(true); setStatus('verified'); setMessage(copyRef.current.verified);
        window.history.replaceState({}, document.title, `${window.location.pathname}${window.location.hash.includes('lang=') ? window.location.hash : ''}`);
      } else {
        if (sessionResult.data.session) await client.auth.signOut();
        setSession(null); setVerificationActive(false); setStatus('ready'); setMessage(copyRef.current.ready);
      }
      const authState = client.auth.onAuthStateChange((event, nextSession) => {
        if (!active) return;
        if (nextSession && event === 'SIGNED_IN' && hasVerificationCallback) {
          setSession(nextSession); setVerificationActive(true); setStatus('verified'); setMessage(copyRef.current.verified);
        } else if (!nextSession) {
          setSession(null); setVerificationActive(false); setStatus('ready'); setMessage(copyRef.current.ready);
        }
      });
      subscription = authState.data.subscription;
    }).catch(() => {
      if (active) { setStatus('configuration-error'); setMessage(copyRef.current.config); }
    });
    return () => { active = false; subscription?.unsubscribe(); };
  }, []);

  async function sendVerification(event) {
    event.preventDefault(); if (!supabase || submitting) return;
    setSubmitting(true); setStatus('pending'); setMessage(copy.sending);
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: false, emailRedirectTo: deleteRedirectUrl } });
    if (error) { setStatus('error'); setMessage(copy.verifyFailed); } else { localStorage.setItem('onebill-delete-request-started', 'true'); setRequested(true); setStatus('pending'); setMessage(copy.linkSent); }
    setSubmitting(false);
  }
  async function deleteAccount(event) {
    event.preventDefault(); if (!supabase || !session || confirmation !== 'DELETE' || !acknowledged || submitting) return;
    setSubmitting(true); setStatus('deleting'); setMessage(copy.deleting);
    const { data, error } = await supabase.functions.invoke('delete-account', { method: 'POST' });
    if (error || data?.success !== true) { setStatus('error'); setMessage(data?.error ? `${copy.deleteFailed} ${data.error}` : copy.deleteFailed); setSubmitting(false); return; }
    localStorage.removeItem('onebill-delete-request-started'); setRequested(false); await supabase.auth.signOut(); setSession(null); setStatus('success'); setMessage(copy.success); setSubmitting(false);
  }
  const canDelete = confirmation === 'DELETE' && acknowledged && !submitting;
  const statusClass = ['error', 'configuration-error'].includes(status) ? 'delete-status error' : status === 'success' ? 'delete-status success' : 'delete-status';
  return <>
    <header className="header"><div className="nav wrap"><a className="brand" href="/" aria-label="EkBill home"><LogoImage/><span>EkBill</span></a><div className="delete-header-actions"><WebsiteLanguageControl lang={lang} onChange={changeDeleteLanguage}/><a className="button button-dark" href="/">{copy.back}</a></div></div></header>
    <main className="delete-page"><div className="wrap delete-wrap">
      <div className="delete-hero"><div className="eyebrow"><i/> {copy.eyebrow}</div><h1>{copy.heading}</h1><p>{copy.intro}</p></div>
      <section className="delete-card"><h2>{copy.deletedTitle}</h2><p>{copy.deleted1}</p><p>{copy.deleted2}</p><p>{copy.deleted3}</p></section>
      <section className="delete-card"><h2>{copy.howTitle}</h2><ol className="delete-steps"><li>{copy.step1}</li><li>{copy.step2}</li><li>{copy.step3}</li></ol><p className="delete-time">{copy.processing}</p></section>
      <section className="delete-card delete-action-card"><h2>{copy.requestTitle}</h2><p className={statusClass} role="status" aria-live="polite">{message}</p>
        {status !== 'success' && !session && <form className="delete-form" onSubmit={sendVerification}><label htmlFor="account-email">{copy.emailLabel}<input id="account-email" type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" required disabled={submitting || status === 'configuration-error'} placeholder={copy.emailPlaceholder}/></label><button className="button button-primary" type="submit" disabled={submitting || status === 'configuration-error'}>{submitting ? copy.wait : requested ? copy.resend : copy.send} <span>→</span></button></form>}
        {status !== 'success' && session && verificationActive && <form className="delete-form" onSubmit={deleteAccount}><p className="verified-account">{copy.verifiedAccount} <strong>{session.user.email || copy.signedIn}</strong></p><label htmlFor="delete-confirmation">{copy.confirmLabel}<input id="delete-confirmation" value={confirmation} onChange={e=>setConfirmation(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck="false" disabled={submitting} placeholder="DELETE"/></label><label className="delete-check"><input type="checkbox" checked={acknowledged} onChange={e=>setAcknowledged(e.target.checked)} disabled={submitting}/><span>{copy.understand}</span></label><div className="delete-actions"><button className="button button-outline" type="button" onClick={async()=>{ setConfirmation(''); setAcknowledged(false); await supabase.auth.signOut(); setSession(null); setVerificationActive(false); setStatus('ready'); setMessage(copy.cancelled); }} disabled={submitting}>{copy.cancel}</button><button className="button delete-button" type="submit" disabled={!canDelete}>{submitting ? copy.deletingButton : copy.deleteButton}</button></div></form>}
        <p className="delete-help">{copy.help} <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.</p>
      </section>
    </div></main>
    <footer className="footer"><div className="wrap footer-inner"><a className="brand" href="/"><LogoImage/><span>EkBill</span></a><p>{copy.footer}</p><a href="/privacy-policy">{copy.privacyLink}</a><a href="/terms-of-service">{lang === 'hi' ? 'सेवा की शर्तें' : lang === 'te' ? 'సేవా నిబంధనలు' : 'Terms of Service'}</a><a href={`mailto:${supportEmail}`}>{supportEmail}</a><small>© {new Date().getFullYear()} EkBill</small></div></footer>
  </>;
}


const policyContent = {
  en: {
    title: 'Privacy Policy — EkBill',
    eyebrow: 'LEGAL & PRIVACY DISCLOSURE',
    heading: <>EkBill <em>Privacy Policy.</em></>,
    lastUpdated: 'Last updated: December 2026',
    intro: 'EkBill is built around a simple principle: your financial and customer data belongs to you. This Privacy Policy explains how our mobile application and website handle information when you manage invoices, customer balances, income, and expenses.',
    sections: [
      {
        title: '1. Offline-First Architecture & Data Storage',
        text: 'EkBill is an offline-first smart billing application. By default, your business details, customer information, invoices, receipts, items, and transactions are stored directly in a private SQLite database residing on your local device. We cannot access, view, or sell your local data.'
      },
      {
        title: '2. Cloud Synchronization (Optional)',
        text: 'When you choose to sign in with Google or your email address and password, your business data can synchronize with our secure Supabase cloud backend (hosted on PostgreSQL). Cloud synchronization uses TLS encryption in transit and Supabase security controls including tenant-isolated Row Level Security (RLS) policies. Only your authenticated account can read or write your business records.'
      },
      {
        title: '3. Device Permissions & How They Are Used',
        items: [
          ['Android Contact Picker', "EkBill does not scan, read, gather, or transmit your device address book. We invoke the standard Android Contact Picker only when you explicitly tap the contact button and choose a single contact's name and phone number to autofill customer details."],
          ['Camera & Storage (RECEIPTS)', 'Permission to access the camera or media library is requested only when you choose to take a photo of a physical bill/receipt or attach an image to an invoice or expense. EkBill does not access any other personal media.'],
          ['Biometric Hardware (USE_BIOMETRIC)', "App lock biometric authentication is performed exclusively on your device through the Android BiometricPrompt API. Your biometric samples (fingerprints/face scans) never leave your device's hardware security module (Secure Element/TEE) and are never accessible to EkBill."]
        ]
      },
      {
        title: '4. Website Analytics and Third-Party Services',
        text: 'The website uses Google Analytics 4 only after you allow analytics in the consent notice. It receives limited website-usage data such as page views; we configure it without advertising features and do not send form contents, customer details, invoices, business records, names, email addresses, or other personally identifiable information. The Android app uses Firebase Crashlytics for crash and technical diagnostic reports. We do not sell, rent, or monetize your business or personal information.'
      },
      {
        title: '5. Data Retention, Backups & Complete Account Deletion',
        text: 'You have total ownership and control over your data:',
        subItems: [
          'Manual Backups: You can export a comprehensive, schema-validated JSON backup of your business records at any time from the app Settings. The exported file can contain sensitive business and customer information and is not encrypted by EkBill; protect it when storing or sharing it.',
          'Account Deletion in App: You can delete your account and all associated cloud data at any time under Settings -> Delete Account.',
          'Online Deletion Portal: If you uninstalled the app or lost your device, you can permanently delete your account and all associated cloud records via our self-service Delete account page.'
        ]
      },
      {
        title: '6. Children\'s Privacy',
        text: 'EkBill is designed for merchants, shopkeepers, and business owners. It is not intended for or directed toward children under 13 years of age.'
      },
      {
        title: '7. Policy Updates & Support Contact',
        text: 'EkBill is maintained by the EkBill developer team. If we make changes to this policy, we will update the date above and post the revised version on this page. If you have questions regarding this Privacy Policy or your data protection, contact our privacy team at:'
      }
    ],
    back: 'Back to website',
    deleteLink: 'Account deletion portal',
    footer: 'Privacy policy and security documentation.'
  },
  hi: {
    title: 'गोपनीयता नीति — EkBill',
    eyebrow: 'कानूनी और गोपनीयता विवरण',
    heading: <>EkBill <em>गोपनीयता नीति।</em></>,
    lastUpdated: 'अंतिम अपडेट: दिसंबर 2026',
    intro: 'EkBill एक सरल सिद्धांत पर आधारित है: आपका वित्तीय और ग्राहक डेटा केवल आपका है। यह गोपनीयता नीति बताती है कि जब आप इनवॉइस, ग्राहक बकाया और आय-व्यय का प्रबंधन करते हैं तो हमारा ऐप और वेबसाइट आपकी जानकारी को कैसे सुरक्षित रखते हैं।',
    sections: [
      {
        title: '1. ऑफ़लाइन-प्रथम संरचना और डेटा सुरक्षा',
        text: 'EkBill एक ऑफ़लाइन-प्रथम बिलिंग ऐप है। डिफ़ॉल्ट रूप से आपके व्यवसाय का विवरण, ग्राहक, बिल, रसीदें और लेनदेन आपके डिवाइस के स्थानीय SQLite डेटाबेस में सुरक्षित रहते हैं। हम आपके स्थानीय डेटा को न तो देख सकते हैं और न ही बेच सकते हैं।'
      },
      {
        title: '2. क्लाउड सिंक (वैकल्पिक)',
        text: 'जब आप Google या ईमेल और पासवर्ड से साइन इन करते हैं, तो आपका डेटा सुरक्षित Supabase क्लाउड से सिंक हो सकता है। यह सिंक TLS एन्क्रिप्शन और रो-लेवल सिक्योरिटी (RLS) द्वारा सुरक्षित रहता है, जिससे केवल आपका प्रमाणित खाता ही आपके डेटा को एक्सेस कर सकता है।'
      },
      {
        title: '3. डिवाइस अनुमतियाँ और उनका उपयोग',
        items: [
          ['Android संपर्क पिकर', 'EkBill आपकी संपर्क सूची को कभी स्कैन, एकत्र या अपलोड नहीं करता। जब आप किसी ग्राहक का विवरण जोड़ने के लिए संपर्क आइकन पर टैप करते हैं, केवल तभी सिस्टम पिकर से चुना गया एक नाम और नंबर उपयोग होता है।'],
          ['कैमरा और स्टोरेज (रसीदें)', 'कैमरा या गैलरी अनुमति केवल तभी ली जाती है जब आप इनवॉइस या खर्च के साथ रसीद की तस्वीर जोड़ना चाहते हैं।'],
          ['बायोमेट्रिक हार्डवेयर', 'ऐप लॉक के लिए बायोमेट्रिक सत्यापन पूरी तरह से आपके फ़ोन के हार्डवेयर (Android BiometricPrompt) द्वारा होता है। आपका बायोमेट्रिक डेटा फ़ोन से बाहर कभी नहीं जाता।']
        ]
      },
      {
        title: '4. वेबसाइट एनालिटिक्स और थर्ड-पार्टी सेवाएँ',
        text: 'वेबसाइट Google Analytics 4 का उपयोग केवल आपकी अनुमति के बाद करती है। इसमें केवल पेज व्यू जैसी सीमित वेबसाइट उपयोग जानकारी जाती है; विज्ञापन सुविधाएँ बंद हैं और फ़ॉर्म की सामग्री, ग्राहक विवरण, इनवॉइस, व्यापार रिकॉर्ड, नाम, ईमेल या अन्य व्यक्तिगत पहचान योग्य जानकारी नहीं भेजी जाती। Android ऐप क्रैश और तकनीकी रिपोर्ट के लिए Firebase Crashlytics का उपयोग करता है। हम आपका डेटा बेचते या किराए पर नहीं देते।'
      },
      {
        title: '5. डेटा बैकअप और खाता हटाना',
        text: 'आपका अपने डेटा पर पूरा नियंत्रण है:',
        subItems: [
          'मैन्युअल बैकअप: आप सेटिंग्स से JSON बैकअप एक्सपोर्ट कर सकते हैं। इसमें संवेदनशील जानकारी हो सकती है और EkBill इसे एन्क्रिप्ट नहीं करता; इसे सुरक्षित रखें।',
          'ऐप में खाता हटाना: आप सेटिंग्स -> खाता हटाएं से अपना खाता और क्लाउड डेटा कभी भी स्थायी रूप से हटा सकते हैं।',
          'ऑनलाइन खाता हटाना: यदि ऐप इंस्टॉल नहीं है, तो आप Delete account पेज से सीधे अपना खाता हटा सकते हैं।'
        ]
      },
      {
        title: '6. बच्चों की गोपनीयता',
        text: 'EkBill व्यावसायिक उपयोग और दुकानदारों के लिए है और 13 वर्ष से कम उम्र के बच्चों के लिए निर्देशित नहीं है।'
      },
      {
        title: '7. संपर्क',
        text: 'EkBill का रखरखाव EkBill डेवलपर टीम करती है। गोपनीयता नीति या डेटा सुरक्षा से संबंधित किसी भी प्रश्न के लिए हमारी सहायता टीम से संपर्क करें:'
      }
    ],
    back: 'वेबसाइट पर वापस जाएं',
    deleteLink: 'खाता हटाने का पोर्टल',
    footer: 'गोपनीयता नीति और सुरक्षा विवरण।'
  },
  te: {
    title: 'గోప్యతా విధానం — EkBill',
    eyebrow: 'చట్టపరమైన మరియు గోప్యతా వివరాలు',
    heading: <>EkBill <em>గోప్యతా విధానం.</em></>,
    lastUpdated: 'చివరి నవీకరణ: డిసెంబర్ 2026',
    intro: 'EkBill ఒక స్పష్టమైన సూత్రంపై నిర్మించబడింది: మీ ఆర్థిక మరియు కస్టమర్ డేటా పూర్తిగా మీదే. మీరు ఇన్‌వాయిస్‌లు, బకాయిలు మరియు ఆదాయ-ఖర్చులను నిర్వహించేటప్పుడు మా యాప్ మరియు వెబ్‌సైట్ సమాచారాన్ని ఎలా భద్రపరుస్తాయో ఈ విధానం వివరిస్తుంది.',
    sections: [
      {
        title: '1. ఆఫ్‌లైన్-ఫస్ట్ విధానం & డేటా నిల్వ',
        text: 'EkBill ఒక ఆఫ్‌లైన్-ఫస్ట్ బిల్లింగ్ యాప్. మీ వ్యాపార వివరాలు, కస్టమర్లు, బిల్లులు మరియు లావాదేవీలు మీ పరికరంలోని స్థానిక SQLite డేటాబేస్‌లో సురక్షితంగా నిల్వ చేయబడతాయి. మేము మీ స్థానిక డేటాను చూడలేము లేదా విక్రయించలేము.'
      },
      {
        title: '2. క్లౌడ్ సింక్ (ఐచ్ఛికం)',
        text: 'మీరు Google లేదా ఇమెయిల్ మరియు పాస్‌వర్డ్‌తో సైన్ ఇన్ చేసినప్పుడు, మీ డేటా సురక్షితమైన Supabase క్లౌడ్‌తో సింక్ అవుతుంది. ఇది TLS ఎన్‌క్రిప్షన్ మరియు రో-లెవల్ సెక్యూరిటీ (RLS) ద్వారా రక్షించబడుతుంది, తద్వారా మీ అధీకృత ఖాతా మాత్రమే మీ రికార్డులను పొందగలదు.'
      },
      {
        title: '3. పరికర అనుమతులు మరియు వాటి ఉపయోగం',
        items: [
          ['Android కాంటాక్ట్ పికర్', 'EkBill మీ పరిచయాల జాబితాను ఎప్పుడూ స్కాన్ చేయదు లేదా సేకరించదు. కస్టమర్ వివరాలను నింపడానికి మీరు కాంటాక్ట్ బటన్‌ను నొక్కి ఒక కాంటాక్ట్‌ను ఎంచుకున్నప్పుడు మాత్రమే ఆ పేరు మరియు నంబర్ ఉపయోగించబడుతుంది.'],
          ['కెమెరా & స్టోరేజ్ (రసీదులు)', 'ఇన్‌వాయిస్ లేదా ఖర్చులకు పేపర్ రసీదుల ఫోటోలను జోడించడానికి ఎంచుకున్నప్పుడు మాత్రమే కెమెరా లేదా మీడియా అనుమతి కోరబడుతుంది.'],
          ['బయోమెట్రిక్ హార్డ్‌వేర్', 'యాప్ లాక్ బయోమెట్రిక్ అన్‌లాక్ పూర్తిగా మీ ఫోన్ హార్డ్‌వేర్ (Android BiometricPrompt) ద్వారా నిర్వహించబడుతుంది. బయోమెట్రిక్ సమాచారం మీ పరికరం వెలుపలకు ఎప్పటికీ వెళ్లదు.']
        ]
      },
      {
        title: '4. వెబ్‌సైట్ అనలిటిక్స్ మరియు థర్డ్-పార్టీ సేవలు',
        text: 'మీ అనుమతి ఇచ్చిన తర్వాత మాత్రమే వెబ్‌సైట్ Google Analytics 4 ను ఉపయోగిస్తుంది. పేజ్ వ్యూల వంటి పరిమిత వెబ్‌సైట్ వినియోగ సమాచారం మాత్రమే పంపబడుతుంది; ఫారమ్ విషయాలు, కస్టమర్ వివరాలు, ఇన్‌వాయిస్‌లు, వ్యాపార రికార్డులు, పేర్లు, ఇమెయిల్‌లు లేదా ఇతర వ్యక్తిగత గుర్తింపు సమాచారాన్ని మేము పంపము. Android యాప్ క్రాష్ మరియు సాంకేతిక నివేదికల కోసం Firebase Crashlytics ను ఉపయోగిస్తుంది. మేము మీ వ్యాపార సమాచారాన్ని విక్రయించము.'
      },
      {
        title: '5. డేటా బ్యాకప్ మరియు ఖాతా తొలగింపు',
        text: 'మీ డేటాపై మీకు పూర్తి యాజమాన్యం మరియు నియంత్రణ ఉన్నాయి:',
        subItems: [
          'మాన్యువల్ బ్యాకప్‌లు: యాప్ సెట్టింగ్‌ల నుండి మీరు JSON బ్యాకప్‌ను ఎగుమతి చేసుకోవచ్చు. ఇందులో సున్నితమైన సమాచారం ఉండవచ్చు; EkBill దీన్ని ఎన్‌క్రిప్ట్ చేయదు కాబట్టి సురక్షితంగా ఉంచండి.',
          'యాప్‌లో ఖాతా తొలగింపు: సెట్టింగ్‌లు -> ఖాతాను తొలగించండి ద్వారా మీ క్లౌడ్ డేటాను ఎప్పుడైనా శాశ్వతంగా తొలగించవచ్చు.',
          'ఆన్‌లైన్ తొలగింపు పోర్టల్: యాప్ అన్‌ఇన్‌స్టాల్ చేసిన సందర్భంలో Delete account పేజీ ద్వారా మీ ఖాతాను నేరుగా తొలగించవచ్చు.'
        ]
      },
      {
        title: '6. పిల్లల గోప్యత',
        text: 'EkBill వ్యాపారులు మరియు దుకాణదారుల కోసం రూపొందించబడింది మరియు 13 సంవత్సరాల లోపు పిల్లల కోసం ఉద్దేశించినది కాదు.'
      },
      {
        title: '7. సంప్రదింపు వివరాలు',
        text: 'EkBill‌ను EkBill డెవలపర్ బృందం నిర్వహిస్తుంది. గోప్యతా విధానం లేదా డేటా రక్షణకు సంబంధించి ఏవైనా ప్రశ్నలు ఉంటే మా మద్దతు బృందాన్ని సంప్రదించండి:'
      }
    ],
    back: 'వెబ్‌సైట్‌కు తిరిగి',
    deleteLink: 'ఖాతా తొలగింపు పోర్టల్',
    footer: 'గోప్యతా విధానం మరియు భద్రతా సమాచారం.'
  }
};

function PrivacyPolicyPage() {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem('onebill-site-language');
    return ['en', 'hi', 'te'].includes(saved) ? saved : 'en';
  });
  const copy = policyContent[lang] || policyContent.en;
  function changePolicyLanguage(value) {
    setLang(value);
    localStorage.setItem('onebill-site-language', value);
  }

  useEffect(() => {
    document.documentElement.lang = lang;
    setPageSEO({ title: copy.title, description: copy.intro, path: '/privacy-policy', schema: { '@context': 'https://schema.org', '@type': 'WebPage', name: copy.title, url: `${siteUrl}/privacy-policy`, description: copy.intro, inLanguage: lang === 'hi' ? 'hi-IN' : lang === 'te' ? 'te-IN' : 'en-IN' } });
  }, [lang]);

  return <>
    <header className="header"><div className="nav wrap">
      <a className="brand" href="/" aria-label="EkBill home"><LogoImage/><span>EkBill</span></a>
      <div className="delete-header-actions">
        <WebsiteLanguageControl lang={lang} onChange={changePolicyLanguage}/>
        <a className="button button-dark" href="/">{copy.back}</a>
      </div>
    </div></header>
    <main className="delete-page"><div className="wrap delete-wrap">
      <div className="delete-hero">
        <div className="eyebrow"><i/> {copy.eyebrow}</div>
        <h1>{copy.heading}</h1>
        <p style={{ fontSize: '11px', fontWeight: '700', color: 'var(--green)', letterSpacing: '0.05em', marginBottom: '14px' }}>{copy.lastUpdated}</p>
        <p>{copy.intro}</p>
      </div>
      {copy.sections.map((sec, i) => (
        <section className="delete-card" key={i}>
          <h2>{sec.title}</h2>
          {sec.text && <p>{sec.text}</p>}
          {sec.items && (
            <ul style={{ margin: '14px 0', paddingLeft: '20px', display: 'grid', gap: '10px', fontSize: '13px', color: '#566a61', lineHeight: '1.7' }}>
              {sec.items.map(([subhead, desc], j) => (
                <li key={j}><strong>{subhead}:</strong> {desc}</li>
              ))}
            </ul>
          )}
          {sec.subItems && (
            <ul style={{ margin: '14px 0', paddingLeft: '20px', display: 'grid', gap: '10px', fontSize: '13px', color: '#566a61', lineHeight: '1.7' }}>
              {sec.subItems.map((item, k) => (
                <li key={k}>{item}</li>
              ))}
            </ul>
          )}
          {i === copy.sections.length - 1 && (
            <div style={{ marginTop: '14px' }}>
              <a className="support-email" href={`mailto:${supportEmail}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: '700', color: 'var(--green)', fontSize: '14px' }}>
                ✉ {supportEmail}
              </a>
            </div>
          )}
        </section>
      ))}
      <section className="delete-card" style={{ borderLeft: '3px solid var(--green)' }}>
        <h2>{lang === 'hi' ? 'महत्वपूर्ण लिंक्स' : lang === 'te' ? 'ముఖ్యమైన లింకులు' : 'Helpful Privacy Links'}</h2>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginTop: '12px' }}>
          <a className="button button-outline" href="/delete-account">{copy.deleteLink} ↗</a>
          <a className="button button-outline" href="/">{copy.back} ↗</a>
        </div>
      </section>
    </div></main>
    <footer className="footer"><div className="wrap footer-inner">
      <a className="brand" href="/"><LogoImage/><span>EkBill</span></a>
      <p>{copy.footer}</p>
      <a href="/delete-account">{copy.deleteLink}</a>
      <a href={`mailto:${supportEmail}`}>{supportEmail}</a>
      <small>© {new Date().getFullYear()} EkBill</small>
    </div></footer>
  </>;
}

function App() {
  const [lang, setLang] = useState(() => { const saved = localStorage.getItem('onebill-site-language'); return ['en','hi','te'].includes(saved) ? saved : 'en'; });
  const [menu, setMenu] = useState(false);
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const languageMenuRef = useRef(null);
  const [activeFeature, setActiveFeature] = useState(0);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [faq, setFaq] = useState(-1);
  const [supportOpen, setSupportOpen] = useState(false);
  const t = content[lang] || content.en;
  useEffect(() => {
    document.documentElement.lang = lang;
    setPageSEO({ title: lang === 'hi' ? 'EkBill — आसान बिलिंग' : lang === 'te' ? 'EkBill — సులభమైన బిల్లింగ్' : 'EkBill — Clear billing for everyday business', description: lang === 'hi' ? 'EkBill एक ऑफ़लाइन Android बिलिंग ऐप है जो इनवॉइस, ग्राहक बकाया, भुगतान, आय और खर्च संभालने में मदद करता है।' : lang === 'te' ? 'EkBill ఆఫ్‌లైన్ Android బిల్లింగ్ యాప్. ఇన్‌వాయిస్‌లు, కస్టమర్ బకాయిలు, చెల్లింపులు, ఆదాయం మరియు ఖర్చులను నిర్వహించండి.' : 'EkBill is an offline Android billing app for invoice management, customer balances, payment tracking, income, expenses, and everyday small-business management.', path: '/' });
  }, [lang]);
  useEffect(() => {
    function closeLanguageMenu(event) { if (languageMenuRef.current && !languageMenuRef.current.contains(event.target)) setLanguageMenuOpen(false); }
    function closeOnEscape(event) { if (event.key === 'Escape') setLanguageMenuOpen(false); }
    document.addEventListener('mousedown', closeLanguageMenu);
    document.addEventListener('touchstart', closeLanguageMenu);
    document.addEventListener('keydown', closeOnEscape);
    return () => { document.removeEventListener('mousedown', closeLanguageMenu); document.removeEventListener('touchstart', closeLanguageMenu); document.removeEventListener('keydown', closeOnEscape); };
  }, []);
  const navIds = ['#features', '#how', '#invoice', '#contact', '/privacy-policy', '#faq'];
  function changeLanguage(value) { setLang(value); localStorage.setItem('onebill-site-language', value); setLanguageMenuOpen(false); }
  return <>
    <header className="header"><div className="nav wrap">
      <a className="brand" href="#top" aria-label="EkBill"><LogoImage/><span>EkBill</span></a>
      <nav className={menu?'nav-links show':'nav-links'}>{t.nav.map((label,i)=><a key={navIds[i]} href={navIds[i]} onClick={()=>setMenu(false)}>{label}</a>)}<a className="nav-delete-link" href="/delete-account" onClick={()=>setMenu(false)}>{lang==='hi'?'खाता हटाएं':lang==='te'?'ఖాతాను తొలగించండి':'Delete account'}</a></nav>
      <div className="nav-actions"><div className="language-control" ref={languageMenuRef}><button className="language-trigger" type="button" aria-label="Choose website language" aria-haspopup="listbox" aria-expanded={languageMenuOpen} onClick={()=>setLanguageMenuOpen(!languageMenuOpen)}><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg><span>{lang==='en'?'English':lang==='hi'?'हिन्दी':'తెలుగు'}</span><svg className="language-caret" aria-hidden="true" viewBox="0 0 12 12"><path d="m2 4 4 4 4-4"/></svg></button>{languageMenuOpen&&<div className="language-popover" role="listbox" aria-label="Website language"><div className="language-popover-title">{lang==='en'?'Website language':lang==='hi'?'वेबसाइट की भाषा':'వెబ్‌సైట్ భాష'}</div>{[['en','English','EN'],['hi','हिन्दी','HI'],['te','తెలుగు','TE']].map(([code,label,short])=><button type="button" role="option" aria-selected={lang===code} className={lang===code?'language-option selected':'language-option'} key={code} onClick={()=>changeLanguage(code)}><span className="language-option-name"><b>{label}</b><small>{short}</small></span><span className="language-check">{lang===code?'✓':''}</span></button>)}</div>}</div><DownloadLink label={t.download} className="button button-dark"/><button className="menu-button" onClick={()=>setMenu(!menu)} aria-label={lang==='en'?'Toggle navigation':lang==='hi'?'मेन्यू खोलें':'మెనూ తెరవండి'}>{menu?'×':'☰'}</button></div>
    </div></header>
    <main id="top">
 <section className="hero"><div className="wrap hero-grid"><div className="hero-copy"><div className="eyebrow"><i/> {t.heroEyebrow}</div><h1>{t.heroTitle}</h1><p>{t.heroText}</p><div className="hero-buttons"><DownloadLink label={t.download}/><a className="button button-outline" href="#features">{t.explore} <span>↘</span></a></div><div className="hero-notes">{t.heroNotes.map((x,i)=><span key={x}>{['◉','⌁','₹'][i]} {x}</span>)}</div></div><div className="hero-visual"><picture className="hero-picture"><source srcSet="/assets/business-overview.webp" type="image/webp"/><img className="hero-screenshot" src="/assets/business-overview.png" width="1024" height="1536" decoding="async" alt={lang==='en'?'EkBill business overview app screen':lang==='hi'?'EkBill व्यवसाय ओवरव्यू ऐप स्क्रीन':'EkBill వ్యాపార అవలోకనం యాప్ స్క్రీన్'} /></picture></div></div></section>
      <section className="trust-strip"><div className="wrap trust-inner">{t.strip.map((x,i)=>i===0?<span key={x}>{x}</span>:<b key={x}>{x}</b>)}</div></section>
      <section className="section wrap" id="features"><div className="section-heading"><div><div className="eyebrow">{t.featureEyebrow}</div><h2>{t.featureTitle}</h2></div><p>{t.featureIntro}</p></div><div className="feature-layout"><div className="feature-tabs">{t.features.map((f,i)=><button key={i} className={activeFeature===i?'feature-tab selected':'feature-tab'} onClick={()=>setActiveFeature(i)}><span>{['▤','◎','↗','⌁','Aa','⌑'][i]}</span><b>{f[0]}</b><i>↗</i></button>)}</div><article className="feature-detail"><div className="detail-icon">{['▤','◎','↗','⌁','Aa','⌑'][activeFeature]}</div><div className="eyebrow">{String(activeFeature+1).padStart(2,'0')} / 06</div><h3>{t.features[activeFeature][0]}</h3><p>{t.features[activeFeature][1]}</p><div className="detail-more">{t.features[activeFeature][2]}</div><a href="#how">{t.featureLink} <span>→</span></a></article></div></section>
      <section className="workflow" id="how"><div className="wrap workflow-grid"><div><div className="eyebrow">{t.flowEyebrow}</div><h2>{t.flowTitle}</h2><p>{t.flowText}</p><ol className="steps">{t.steps.map(([title,desc],i)=><li key={title}><b>0{i+1}</b><span><strong>{title}</strong><small>{desc}</small></span></li>)}</ol></div><div className="phone-wrap"><div className="phone"><div className="phone-top"><span>HARVEST</span><span>⌁　▣　♧</span></div><div className="search">⌕　 {t.phoneSearch}</div><small className="count">6 {t.phoneCustomers}</small><div className="customer-list">{customers.slice(0,4).map(([initial,name,phone,balance])=><div className="customer" key={name}><span className="initial">{initial}</span><span className="customer-name"><b>{name}</b><small>{phone}</small></span><span className={balance?'due':'clear'}>{balance||t.clear}</span></div>)}</div><div className="phone-tabs">{t.tabs.map((label,i)=><span className={i===1?'on':''} key={label}>{['▦','♙','₹','▣'][i]}<small>{label}</small></span>)}</div></div><div className="phone-caption">{t.phoneCaption}</div></div></div></section>
      <section className="invoice-section" id="invoice"><div className="wrap invoice-grid"><div className="invoice-copy"><div className="eyebrow">{t.invoiceEyebrow}</div><h2>{t.invoiceTitle}</h2><p>{t.invoiceIntro}</p><div className="invoice-points">{t.invoicePoints.map(x=><span key={x}>✓ {x}</span>)}</div><button className="text-button" onClick={()=>setInvoiceOpen(!invoiceOpen)}>{invoiceOpen?t.hideDetails:t.showDetails} <span>{invoiceOpen?'−':'+'}</span></button>{invoiceOpen&&<div className="invoice-explainer">{t.invoiceExplain}</div>}</div><article className="invoice-paper"><div className="invoice-top"><div><div className="shop-mark">H</div><h3>HARVEST grocer</h3><small>{t.quality}</small><p>987654321 · example123@gmail.com<br/>shop 4, #Main, Hyderabad<br/><b>GSTIN: 36AAAAA0000A1Z0</b></p></div><div className="invoice-id"><span>{lang==='en'?'INVOICE':lang==='hi'?'इनवॉइस':'ఇన్‌వాయిస్'}</span><b>OB-000001</b><small>{t.date}: 09/10/2026</small><small>{t.dueDate}: 10/10/2026</small><i>{t.unpaid}</i></div></div><div className="note-line"><b>{t.note}</b> {t.thankYou}</div><div className="billto"><small>{t.billTo}</small><b>Aadesh (Room Mate)</b><span>Phone: 7972000826</span></div><div className="items"><div className="item-row item-head"><span>{t.item}</span><span>{t.qty}</span><span>{t.unitPrice}</span><span>{t.amount}</span></div><div className="item-row"><span>Oxy Pesticides</span><span>1</span><span>₹580.00</span><span>₹580.00</span></div><div className="item-row"><span>Nitro Fertilizers</span><span>1</span><span>₹850.00</span><span>₹850.00</span></div><div className="item-row"><span>Seeds</span><span>1</span><span>₹550.00</span><span>₹550.00</span></div><div className="item-row"><span>Multigrain chemicals</span><span>12</span><span>₹547.00</span><span>₹6,564.00</span></div></div><div className="invoice-totals"><div><span>{t.subtotal}</span><b>₹8,544.00</b></div><div><span>{t.discount}</span><b>− ₹20.00</b></div><div><span>{t.interest}</span><b>₹6.00</b></div><div className="total"><span>{t.total}</span><b>₹8,530.00</b></div><div className="balance"><span>{t.balance}</span><b>₹8,530.00</b></div></div><div className="upi-box"><div className="qr">▦</div><div><b>{t.payUpi}</b><span>{t.scan}</span><strong>UPI ID: 987654321@upi</strong><small>{t.account}: Asraf</small></div></div></article></div></section>
      <section className="customer-section" id="customers"><div className="wrap customer-grid"><div><div className="eyebrow">{t.customerEyebrow}</div><h2>{t.customerTitle}</h2><p>{t.customerIntro}</p><a className="text-button" href="#how">{t.customerLink} <span>→</span></a></div><div className="ledger-card"><div className="ledger-head"><div><b>{t.customerList}</b><small>{t.customerSubtitle}</small></div><span>⌕</span></div>{customers.map(([initial,name,phone,balance])=><div className="ledger-row" key={name}><span className="initial">{initial}</span><span className="customer-name"><b>{name}</b><small>{phone}</small></span><span className={balance?'due':'clear'}>{balance||t.clear}</span></div>)}</div></div></section>
      <section className="contact-section" id="contact"><div className="wrap contact-grid"><div><div className="eyebrow">{t.careEyebrow}</div><h2>{t.careTitle}</h2><p>{supportCopy[lang].intro}</p><div className="contact-note">{supportCopy[lang].emailNote}</div></div><div className="support-options"><article className="support-option"><div className="support-option-icon" aria-hidden="true">✉</div><div><h3>{lang==='hi'?'ईमेल सहायता':lang==='te'?'ఇమెయిల్ సహాయం':'Email support'}</h3><p>{lang==='hi'?'अपने डिफ़ॉल्ट मेल ऐप से हमें सीधे ईमेल भेजें।':lang==='te'?'మీ డిఫాల్ట్ మెయిల్ యాప్ నుండి మాకు నేరుగా ఇమెయిల్ పంపండి.':'Send us an email directly from your default mail app.'}</p><a className="button button-outline" href={`mailto:${supportEmail}`}>{lang==='hi'?'ईमेल सहायता':lang==='te'?'ఇమెయిల్ సహాయం':'Email support'} <span>→</span></a></div></article><article className="support-option support-option-primary"><div className="support-option-icon" aria-hidden="true">✦</div><div><h3>{lang==='hi'?'सहायता टिकट भेजें':lang==='te'?'సహాయ టికెట్ పంపండి':'Submit a support ticket'}</h3><p>{lang==='hi'?'जानकारी सुरक्षित रूप से साझा करें और टिकट आईडी पाएं।':lang==='te'?'వివరాలను సురక్షితంగా పంపి టికెట్ ID పొందండి.':'Share the details securely and receive a ticket ID for reference.'}</p><button className="button button-primary" type="button" onClick={() => setSupportOpen(true)}>{lang==='hi'?'टिकट भेजें':lang==='te'?'టికెట్ పంపండి':'Submit a ticket'} <span>→</span></button></div></article></div></div></section>
      <section className="faq-section wrap" id="faq"><div className="section-heading"><div><div className="eyebrow">{t.faqEyebrow}</div><h2>{t.faqTitle}</h2></div><p>{t.faqIntro}</p></div><div className="faq-list">{t.faqs.map(([q,a],i)=><div className="faq-row" key={q}><button aria-expanded={faq===i} aria-controls={`faq-answer-${i}`} onClick={()=>setFaq(faq===i?-1:i)}><b>{q}</b><span aria-hidden="true">{faq===i?'−':'+'}</span></button>{faq===i&&<p id={`faq-answer-${i}`}>{a}</p>}</div>)}</div></section>
      <section className="download-section" id="download"><div className="wrap download-inner"><div><div className="eyebrow">{t.ready}</div><h2>{t.readyTitle}</h2><p>{t.readyText}</p></div><div className="download-action"><DownloadLink label={t.download}/><small>{t.installNote}</small><span>{t.waiting}</span></div></div></section>
    </main>
    <footer className="footer"><div className="wrap footer-inner"><a className="brand" href="#top"><LogoImage/><span>EkBill</span></a><p>{t.footer}</p><a href="/privacy-policy">{lang==='hi'?'गोपनीयता नीति':lang==='te'?'గోప్యతా విధానం':'Privacy policy'}</a><a href="/terms-of-service">{lang==='hi'?'सेवा की शर्तें':lang==='te'?'సేవా నిబంధనలు':'Terms of Service'}</a><a href="/delete-account">{lang==='hi'?'खाता हटाएं':lang==='te'?'ఖాతాను తొలగించండి':'Delete account'}</a><a href="#download">{t.getApp} ↗</a><small>© {new Date().getFullYear()} EkBill</small></div></footer>
    {supportOpen && <SupportTicketDialog lang={lang} onClose={() => setSupportOpen(false)} />}
  </>;
}

function ResetPasswordRedirectPage() {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem('onebill_lang');
    return saved === 'hi' || saved === 'te' ? saved : 'en';
  });
  const appDeepLink = `onebill://reset-password${window.location.search}${window.location.hash}`;

  useEffect(() => {
    const timer = setTimeout(() => {
      window.location.href = appDeepLink;
    }, 150);
    return () => clearTimeout(timer);
  }, [appDeepLink]);

  const copy = {
    en: {
      title: 'Open EkBill to Reset Password',
      desc: 'Opening the EkBill app to complete your password reset. If it does not open automatically, tap the button below.',
      btn: 'Open in EkBill App',
      back: 'Back to Home',
    },
    hi: {
      title: 'पासवर्ड रीसेट करने के लिए EkBill खोलें',
      desc: 'आपका पासवर्ड रीसेट पूरा करने के लिए EkBill ऐप खुल रहा है। यदि ऐप अपने आप नहीं खुलता है, तो नीचे दिए गए बटन पर टैप करें।',
      btn: 'EkBill ऐप में खोलें',
      back: 'होम पर वापस जाएं',
    },
    te: {
      title: 'పాస్‌వర్డ్ రీసెట్ చేయడానికి EkBill తెరవండి',
      desc: 'మీ పాస్‌వర్డ్ రీసెట్ పూర్తి చేయడానికి EkBill యాప్ తెరవబడుతోంది. ఆటోమేటిక్‌గా తెరవబడకపోతే క్రింది బటన్‌పై నొక్కండి.',
      btn: 'EkBill యాప్‌లో తెరవండి',
      back: 'హోమ్‌కు తిరిగి వెళ్ళండి',
    },
  }[lang];

  return (
    <main className="wrap" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ maxWidth: 440, width: '100%', textAlign: 'center', padding: 28, borderRadius: 16, border: '1px solid rgba(0,0,0,0.08)', background: '#fff' }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 20 }}>
          {['en', 'hi', 'te'].map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => { localStorage.setItem('onebill_lang', l); setLang(l); }}
              className={lang === l ? 'button' : 'button button-outline'}
              style={{ padding: '6px 12px', fontSize: 13 }}
            >
              {l === 'en' ? 'English' : l === 'hi' ? 'हिन्दी' : 'తెలుగు'}
            </button>
          ))}
        </div>
        <LogoImage alt="EkBill" style={{ width: 56, height: 56, margin: '0 auto 16px' }} />
        <h1 style={{ fontSize: 22, marginBottom: 10 }}>{copy.title}</h1>
        <p style={{ opacity: 0.8, lineHeight: 1.5, marginBottom: 22 }}>{copy.desc}</p>
        <a className="button" href={appDeepLink} style={{ display: 'inline-block', marginBottom: 14 }}>
          {copy.btn}
        </a>
        <div>
          <a href="/" style={{ fontSize: 14, opacity: 0.7 }}>{copy.back}</a>
        </div>
      </div>
    </main>
  );
}

function TermsOfServicePage() {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem('onebill_lang');
    return saved === 'hi' || saved === 'te' ? saved : 'en';
  });
  const copy = {
    en: {
      title: 'Terms of Service',
      updated: 'Last updated: December 2026',
      p1: 'EkBill is a billing, customer ledger, and business record-keeping app. By using EkBill, you agree to use the app lawfully and maintain accurate backups of your business records.',
      p2: 'You retain full ownership of your business data. Cloud sync and backup features are provided on a best-effort basis; you are responsible for keeping your account credentials secure.',
      p3: 'For questions or support, contact onebill.support@gmail.com.',
      back: 'Back to Home',
    },
    hi: {
      title: 'सेवा की शर्तें',
      updated: 'अंतिम अपडेट: दिसंबर 2026',
      p1: 'EkBill एक बिलिंग, ग्राहक खाता और व्यापार रिकॉर्ड ऐप है। EkBill का उपयोग करके, आप ऐप का वैध उपयोग करने और अपने व्यापार रिकॉर्ड का बैकअप रखने के लिए सहमत होते हैं।',
      p2: 'आपके व्यापार डेटा का पूर्ण स्वामित्व आपका है। क्लाउड सिंक और बैकअप सुविधाएं सर्वोत्तम प्रयास के आधार पर दी जाती हैं; अपने खाते की सुरक्षा की जिम्मेदारी आपकी है।',
      p3: 'सहायता या प्रश्नों के लिए onebill.support@gmail.com पर संपर्क करें।',
      back: 'होम पर वापस जाएं',
    },
    te: {
      title: 'సేవా నిబంధనలు',
      updated: 'చివరిగా నవీకరించబడింది: డిసెంబర్ 2026',
      p1: 'EkBill ఒక బిల్లింగ్, కస్టమర్ లెడ్జర్ మరియు వ్యాపార రికార్డుల యాప్. EkBill ఉపయోగించడం ద్వారా, మీరు యాప్‌ను చట్టబద్ధంగా ఉపయోగించడానికి మరియు మీ వ్యాపార రికార్డుల బ్యాకప్ ఉంచుకోవడానికి అంగీకరిస్తున్నారు.',
      p2: 'మీ వ్యాపార డేటాపై పూర్తి యాజమాన్యం మీదే. క్లౌడ్ సింక్ మరియు బ్యాకప్ ఫీచర్లు ఉత్తమ ప్రయత్న ప్రాతిపదికన అందించబడతాయి; మీ ఖాతా భద్రతకు మీరే బాధ్యత వహిస్తారు.',
      p3: 'సహాయం లేదా ప్రశ్నల కోసం onebill.support@gmail.com కు సంప్రదించండి.',
      back: 'హోమ్‌కు తిరిగి వెళ్ళండి',
    },
  }[lang];

  const sections = lang === 'hi' ? [
    ['1. स्वीकृति और दायरा', 'EkBill का उपयोग करके आप इन शर्तों से सहमत होते हैं। ये शर्तें ऐप, वेबसाइट, खाते, क्लाउड सिंक और संबंधित सुविधाओं पर लागू होती हैं।'],
    ['2. खाता और सुरक्षा', 'खाता बनाने के लिए सही जानकारी दें और अपना पासवर्ड, सत्यापन लिंक तथा डिवाइस सुरक्षित रखें। आपके खाते से होने वाली गतिविधि की जिम्मेदारी आपकी है।'],
    ['3. आपका डेटा', 'आप अपने व्यवसाय, ग्राहक, इनवॉइस और वित्तीय रिकॉर्ड के स्वामी रहते हैं। इन रिकॉर्ड को रखने और उपयोग करने के आवश्यक अधिकार आपके पास हैं, यह सुनिश्चित करना आपकी जिम्मेदारी है।'],
    ['4. क्लाउड सिंक और बैकअप', 'क्लाउड सिंक और बैकअप सुविधाएं सर्वोत्तम प्रयास के आधार पर उपलब्ध हैं। महत्वपूर्ण रिकॉर्ड की अलग बैकअप कॉपी रखना आपकी जिम्मेदारी है।'],
    ['5. स्वीकार्य उपयोग', 'ऐप का उपयोग कानून का पालन करते हुए करें। अनधिकृत पहुंच, धोखाधड़ी, दुरुपयोग, सुरक्षा को नुकसान या किसी अन्य व्यक्ति के डेटा का अनुचित उपयोग न करें।'],
    ['6. उपलब्धता और सीमाएं', 'हम सेवा को उपयोगी और सुरक्षित रखने का प्रयास करते हैं, लेकिन बिना रुकावट या त्रुटि-मुक्त उपलब्धता की गारंटी नहीं देते। EkBill लेखांकन, कर, कानूनी या वित्तीय सलाह नहीं है।'],
    ['7. खाता बंद करना और हटाना', 'आप ऐप या वेबसाइट के Delete account विकल्प से खाता हटाने का अनुरोध कर सकते हैं। डेटा हटाने की प्रक्रिया Privacy Policy में बताई गई है।'],
    ['8. शर्तों में बदलाव', 'हम समय-समय पर इन शर्तों को अपडेट कर सकते हैं। बदलाव प्रकाशित होने के बाद ऐप का उपयोग जारी रखना अपडेट की गई शर्तों की स्वीकृति माना जाएगा।'],
  ] : lang === 'te' ? [
    ['1. అంగీకారం మరియు పరిధి', 'EkBill‌ను ఉపయోగించడం ద్వారా మీరు ఈ నిబంధనలకు అంగీకరిస్తారు. ఇవి యాప్, వెబ్‌సైట్, ఖాతా, క్లౌడ్ సింక్ మరియు సంబంధిత ఫీచర్లకు వర్తిస్తాయి.'],
    ['2. ఖాతా మరియు భద్రత', 'ఖాతా సృష్టించేటప్పుడు సరైన వివరాలు ఇవ్వండి. మీ పాస్‌వర్డ్, ధృవీకరణ లింకులు మరియు పరికరాన్ని సురక్షితంగా ఉంచడం మీ బాధ్యత.'],
    ['3. మీ డేటా', 'మీ వ్యాపారం, కస్టమర్లు, ఇన్‌వాయిస్‌లు మరియు ఆర్థిక రికార్డుల యాజమాన్యం మీకే ఉంటుంది. ఆ డేటాను ఉంచడానికి, ఉపయోగించడానికి అవసరమైన హక్కులు మీకు ఉన్నాయని నిర్ధారించండి.'],
    ['4. క్లౌడ్ సింక్ మరియు బ్యాకప్', 'క్లౌడ్ సింక్ మరియు బ్యాకప్ ఫీచర్లు ఉత్తమ ప్రయత్న ప్రాతిపదికన అందించబడతాయి. ముఖ్యమైన రికార్డులకు ప్రత్యేక బ్యాకప్ ఉంచడం మీ బాధ్యత.'],
    ['5. అనుమతించబడిన ఉపయోగం', 'యాప్‌ను చట్టబద్ధంగా ఉపయోగించండి. అనధికార ప్రాప్యత, మోసం, దుర్వినియోగం, భద్రతకు హాని లేదా ఇతరుల డేటాను అనుచితంగా ఉపయోగించకండి.'],
    ['6. లభ్యత మరియు పరిమితులు', 'సేవను ఉపయోగకరంగా, సురక్షితంగా ఉంచడానికి మేము ప్రయత్నిస్తాము, కానీ నిరంతర లేదా లోపరహిత లభ్యతకు హామీ ఇవ్వము. EkBill అకౌంటింగ్, పన్ను, చట్టపరమైన లేదా ఆర్థిక సలహా కాదు.'],
    ['7. ఖాతా మూసివేత మరియు తొలగింపు', 'యాప్ లేదా వెబ్‌సైట్‌లోని Delete account ఎంపిక ద్వారా ఖాతా తొలగింపును అభ్యర్థించవచ్చు. డేటా తొలగింపు విధానం Privacy Policyలో వివరించబడింది.'],
    ['8. నిబంధనల మార్పులు', 'మేము ఈ నిబంధనలను ఎప్పటికప్పుడు నవీకరించవచ్చు. మార్పుల తర్వాత యాప్‌ను కొనసాగించి ఉపయోగించడం నవీకరించిన నిబంధనలకు అంగీకారంగా పరిగణించబడుతుంది.'],
  ] : [
    ['1. Acceptance and scope', 'By using EkBill, you agree to these Terms of Service. They apply to the app, website, account, cloud sync, backups, and related features.'],
    ['2. Accounts and security', 'Provide accurate account information and protect your password, verification links, and devices. You are responsible for activity performed through your account.'],
    ['3. Your data', 'You retain ownership of your business, customer, invoice, and financial records. You are responsible for having the rights needed to store and use the data you enter.'],
    ['4. Cloud sync and backups', 'Cloud sync and backup features are provided for convenience on a best-effort basis. You are responsible for keeping separate backups of important records.'],
    ['5. Acceptable use', 'Use EkBill lawfully. Do not attempt unauthorized access, fraud, abuse, security interference, or improper use of another person’s data.'],
    ['6. Availability and limitations', 'We work to keep the service useful and secure, but do not guarantee uninterrupted or error-free availability. EkBill is not accounting, tax, legal, or financial advice.'],
    ['7. Account closure and deletion', 'You may request account deletion through the Delete account option in the app or on the website. Our Privacy Policy explains how associated data is handled and deleted.'],
    ['8. Changes to these terms', 'We may update these Terms from time to time. Continuing to use EkBill after changes are published means you accept the updated Terms.'],
  ];

  useEffect(() => {
    document.documentElement.lang = lang;
    setPageSEO({
      title: `${copy.title} — EkBill`,
      description: copy.p1,
      path: '/terms-of-service',
      schema: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: `${copy.title} — EkBill`,
        url: `${siteUrl}/terms-of-service`,
        description: copy.p1,
        inLanguage: lang === 'hi' ? 'hi-IN' : lang === 'te' ? 'te-IN' : 'en-IN',
      },
    });
  }, [lang]);

  return (
    <main className="wrap" style={{ maxWidth: 760, margin: '48px auto', padding: '0 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <a href="/" style={{ fontWeight: 600 }}>← {copy.back}</a>
        <div style={{ display: 'flex', gap: 8 }}>
          {['en', 'hi', 'te'].map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => { localStorage.setItem('onebill_lang', l); setLang(l); }}
              className={lang === l ? 'button' : 'button button-outline'}
              style={{ padding: '6px 12px', fontSize: 13 }}
            >
              {l === 'en' ? 'English' : l === 'hi' ? 'हिन्दी' : 'తెలుగు'}
            </button>
          ))}
        </div>
      </div>
      <h1 style={{ fontSize: 28, marginBottom: 8 }}>{copy.title}</h1>
      <p style={{ opacity: 0.65, marginBottom: 24 }}>{copy.updated}</p>
      <p style={{ lineHeight: 1.7, marginBottom: 16 }}>{copy.p1}</p>
      <p style={{ lineHeight: 1.7, marginBottom: 24 }}>{copy.p2}</p>
      <div style={{ display: 'grid', gap: 20 }}>
        {sections.map(([title, text]) => <section key={title}><h2 style={{ fontSize: 18, marginBottom: 8 }}>{title}</h2><p style={{ lineHeight: 1.7 }}>{text}</p></section>)}
      </div>
      <p style={{ lineHeight: 1.7, marginTop: 24 }}>{copy.p3}</p>
    </main>
  );
}

const currentPath = window.location.pathname.replace(/\/$/, '');
const isDeleteRoute = currentPath === '/delete-account';
const isPrivacyRoute = currentPath === '/privacy-policy' || currentPath === '/privacy';
const isTermsRoute = currentPath === '/terms-of-service' || currentPath === '/terms';
const isResetPasswordRoute = currentPath === '/reset-password';

createRoot(document.getElementById('root')).render(
  <>
    {isDeleteRoute ? <DeleteAccountPage/> :
      isPrivacyRoute ? <PrivacyPolicyPage/> :
      isTermsRoute ? <TermsOfServicePage/> :
      isResetPasswordRoute ? <ResetPasswordRedirectPage/> :
      <App/>}
    <AnalyticsConsent />
  </>
);




