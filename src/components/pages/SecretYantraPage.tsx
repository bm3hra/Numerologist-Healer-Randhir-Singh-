import React, { useState } from 'react';
import {
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  Lock,
  Compass,
  Calendar,
  Flame,
  Eye,
  ZoomIn,
  X,
  CheckCircle2,
  FileCheck2,
  MessageCircle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Layers
} from 'lucide-react';
import { Language } from '../../types';

interface SecretYantraPageProps {
  lang: Language;
  onNavigateHome: () => void;
  onNavigateToPage: (pageId: string) => void;
  onOpenBooking: (serviceName?: string, price?: string) => void;
}

interface BeejMeta {
  syllable: string;
  translit: string;
  occurrences: number;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
}

// Exact 4x4 Beej Akshara Yantra Matrix matching the sacred plate (/assets/aistudio/Yatra_52d10249.jpeg)
const SECRET_YANTRA_MATRIX: string[][] = [
  ['लं', 'वं', 'पं', 'द्रं'],
  ['दं', 'लं', 'यं', 'मं'],
  ['शं', 'बं', 'गं', 'नं'],
  ['मं', 'लं', 'नं', 'मं']
];

const BEEJ_DIRECTORY: Record<string, BeejMeta> = {
  'लं': {
    syllable: 'लं',
    translit: 'Lam',
    occurrences: 3,
    titleEn: 'Prithvi Tattva & Grounding Anchor',
    titleHi: 'पृथ्वी तत्व एवं स्थिरता का आधार',
    descEn: 'Appears 3 times across key grounding chambers of the 4×4 matrix. Associated with Muladhara stability, home & wealth security, and unwavering steadiness.',
    descHi: 'इस 4×4 महायंत्र के 3 प्रमुख आधार कोष्ठों में विराजमान। यह मूलाधार स्थिरता, भूमि-भवन संरक्षण, सुरक्षा और अटूट मानसिक दृढ़ता का प्रतीक है।'
  },
  'मं': {
    syllable: 'मं',
    translit: 'Mam',
    occurrences: 3,
    titleEn: 'Manas Stillness & Mantra Absorption',
    titleHi: 'मन की एकाग्रता एवं मंत्र सिद्धि',
    descEn: 'Appears 3 times anchoring the outer boundary chambers, quieting mental turbulence and deepening meditative absorption during sadhana.',
    descHi: 'यंत्र के 3 प्रमुख कोष्ठों में विराजमान, जो मन की चंचलता को शांत कर ध्यान और मंत्र-साधना में गहन स्थिरता प्रदान करता है।'
  },
  'नं': {
    syllable: 'नं',
    translit: 'Nam',
    occurrences: 2,
    titleEn: 'Naman · Surrender & Karmic Release',
    titleHi: 'नमन · समर्पण एवं कर्म-बंध मुक्ति',
    descEn: 'Appears twice along the lower-right sanctuary quadrant, symbolizing humble surrender to Guru-Tattva and dissolution of karmic knots.',
    descHi: 'निचले दाएँ खंड में दो स्थान पर विराजमान, जो गुरु-तत्व के प्रति समर्पण और सूक्ष्म कर्म-ग्रंथियों से मुक्ति का संकेत देता है।'
  },
  'वं': {
    syllable: 'वं',
    translit: 'Vam',
    occurrences: 1,
    titleEn: 'Jala Tattva & Abundant Flow',
    titleHi: 'जल तत्व एवं समृद्धि प्रवाह',
    descEn: 'Seated in the upper row (Row 1, Cell 2). Represents Svadhisthana fluidity, emotional harmony, and smooth uninterrupted flow of prosperity.',
    descHi: 'प्रथम पंक्ति में स्थित। यह स्वाधिष्ठान जल तत्व, भावनात्मक समरसता और धन-समृद्धि के निर्बाध प्रवाह का प्रतीक है।'
  },
  'पं': {
    syllable: 'पं',
    translit: 'Pam',
    occurrences: 1,
    titleEn: 'Purity & Sanctified Elevation',
    titleHi: 'पावनता एवं आध्यात्मिक उत्थान',
    descEn: 'Positioned in the upper row to support energetic purification, clarity of intention, and auspicious elevation.',
    descHi: 'प्रथम पंक्ति में स्थापित, जो आभामंडल की शुद्धि, पवित्र संकल्प और शुभ उन्नति का संचार करता है।'
  },
  'द्रं': {
    syllable: 'द्रं',
    translit: 'Dram',
    occurrences: 1,
    titleEn: 'Dynamic Momentum & Breakthrough',
    titleHi: 'तीव्र गति एवं अवरोध भेदन',
    descEn: 'Crowning the upper-right corner chamber, channeling swift decisive momentum to break through persistent delays and stagnation.',
    descHi: 'शीर्ष दाएँ कोष्ठ में स्थित, जो दीर्घकालीन अवरोधों को भेदकर रुके हुए कार्यों में शुभ गति प्रदान करता है।'
  },
  'दं': {
    syllable: 'दं',
    translit: 'Dam',
    occurrences: 1,
    titleEn: 'Grace, Restraint & Obstacle Dissolution',
    titleHi: 'दैवीय कृपा एवं बाधा निवारण',
    descEn: 'Seated on the left flank of Row 2. Invokes calm self-mastery, compassionate protection, and quiet dissolution of unseen resistance.',
    descHi: 'द्वितीय पंक्ति के वाम कोष्ठ में स्थापित। यह संयम, दैवीय अनुग्रह और अदृश्य विघ्नों के शांत शमन की ऊर्जा को जागृत करता है।'
  },
  'यं': {
    syllable: 'यं',
    translit: 'Yam',
    occurrences: 1,
    titleEn: 'Vayu Tattva & Heart-Center Flow',
    titleHi: 'वायु तत्व एवं अनाहत प्राण प्रवाह',
    descEn: 'Seated at the inner heart of the 4×4 grid (Row 2, Cell 3). Harmonizes pranic circulation, emotional balance, and subtle intuition.',
    descHi: 'यंत्र के हृदय-केंद्र में स्थित। यह प्राण-प्रवाह, भावनात्मक संतुलन और सूक्ष्म अंतर्दृष्टि को जागृत करता है।'
  },
  'शं': {
    syllable: 'शं',
    translit: 'Sham',
    occurrences: 1,
    titleEn: 'Shanti · Auspicious Peace & Benediction',
    titleHi: 'शांति · मंगलकारी कल्याण एवं सौहार्द',
    descEn: 'Placed on the left flank of Row 3 to radiate tranquil harmony, household peace, and auspicious planetary pacification.',
    descHi: 'तृतीय पंक्ति के वाम कोष्ठ में स्थित, जो गृह-शांति, मंगलकारी सद्भाव और ग्रह-शमन की ऊर्जा प्रसारित करता है।'
  },
  'बं': {
    syllable: 'बं',
    translit: 'Bam',
    occurrences: 1,
    titleEn: 'Protective Containment & Shielding',
    titleHi: 'ऊर्जा कवच एवं संरक्षण',
    descEn: 'Positioned in the inner shield of Row 3, forming an energetic seal that safeguards positive vibrations within the seeker’s space.',
    descHi: 'तृतीय पंक्ति के मध्य कोष्ठ में स्थित, जो सकारात्मक ऊर्जा को सुरक्षित रखने वाले रक्षा कवच की भाँति कार्य करता है।'
  },
  'गं': {
    syllable: 'गं',
    translit: 'Gam',
    occurrences: 1,
    titleEn: 'Ganapati Beej · Remover of Obstacles',
    titleHi: 'गणपति बीज · विघ्नहर्ता एवं शुभ आरंभ',
    descEn: 'Seated at the inner center-right of Row 3, invoking Lord Ganesha’s auspicious grace for wisdom, obstacle removal, and successful undertakings.',
    descHi: 'तृतीय पंक्ति के केंद्र में विराजमान श्री गणेश का पावन बीज अक्षर, जो समस्त विघ्नों का नाश कर कार्य-सिद्धि व विवेक प्रदान करता है।'
  }
};

export const SecretYantraPage: React.FC<SecretYantraPageProps> = ({
  lang,
  onNavigateHome,
  onNavigateToPage,
  onOpenBooking
}) => {
  const isHi = lang === 'hi';
  const [selectedBeej, setSelectedBeej] = useState<string>('लं');
  const [isZoomOpen, setIsZoomOpen] = useState<boolean>(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const activeBeejInfo = BEEJ_DIRECTORY[selectedBeej] || BEEJ_DIRECTORY['लं'];

  const coreDimensions = [
    {
      icon: ShieldCheck,
      titleEn: 'Subtle Aura Shielding & Protection',
      titleHi: 'सूक्ष्म आभामंडल रक्षा एवं नकारात्मक ऊर्जा निवारण',
      descEn: 'Creates a quiet vibrational perimeter around the home sanctum, workplace, or personal meditation space against heavy, draining, or envious influences.',
      descHi: 'घर के पूजा स्थान, कार्यस्थल या व्यक्तिगत साधना कक्ष के चारों ओर एक शांत सकारात्मक ऊर्जा कवच निर्मित करने में सहायक।'
    },
    {
      icon: Flame,
      titleEn: 'Subconscious Clarity & Prati-Prasav Alignment',
      titleHi: 'अवचेतन मन की शुद्धि एवं प्रति-प्रसव साधना समन्वय',
      descEn: 'Resonates with Randhir Singh Ji’s Sri Vidya, Shambhavi, and Prati-Prasav sadhana philosophy—helping dissolve repetitive mental patterns and restore calm inner focus.',
      descHi: 'रणधीर सिंह जी की श्रीविद्या, शांभवी और प्रति-प्रसव साधना परंपरा के अनुरूप, जो अवचेतन मन की उलझनों को शांत कर स्पष्टता प्रदान करता है।'
    },
    {
      icon: Lock,
      titleEn: 'Silent Removal of Hidden Bottlenecks',
      titleHi: 'अदृश्य अवरोधों का शमन एवं रुके कार्यों में गति',
      descEn: 'Preserved traditionally as a private (Gupt) sadhana yantra for seekers experiencing unexplained delays, inner restlessness, or persistent stagnation despite sincere effort.',
      descHi: 'परंपरागत रूप से यह गुप्त यंत्र उन साधकों के लिए उपयोगी माना गया है जो निरंतर प्रयास के बावजूद अदृश्य बाधाओं या मानसिक अस्थिरता का अनुभव करते हैं।'
    },
    {
      icon: Eye,
      titleEn: 'Contemplative Trataka & Sacred Focus',
      titleHi: 'त्राटक, एकाग्रता एवं आध्यात्मिक जागरूकता',
      descEn: 'Its symmetrical 16-chamber Devanagari Beej geometry offers an authentic focal anchor for brief silent gazing, breath awareness, and devotional stillness.',
      descHi: 'इसके 16 कोष्ठों की संतुलित देवनागरी बीज-रचना शांत ध्यान, श्वास जागरूकता और आध्यात्मिक एकाग्रता के लिए दिव्य आधार प्रदान करती है।'
    }
  ];

  const ritualSteps = [
    {
      step: '01',
      titleEn: 'Personal Sankalpa & Birth-Chart Review',
      titleHi: 'व्यक्तिगत संकल्प एवं जन्मतिथि विश्लेषण',
      descEn: 'Before preparing the Secret Yantra, Randhir Singh Ji evaluates your Date of Birth Lo-Shu Grid, current planetary dasha, and specific spiritual or life objective.',
      descHi: 'गुप्त यंत्र तैयार करने से पूर्व रणधीर सिंह जी आपकी जन्मतिथि (लो-शू ग्रिड), वर्तमान ग्रह-ऊर्जा और व्यक्तिगत संकल्प का सूक्ष्म अध्ययन करते हैं।'
    },
    {
      step: '02',
      titleEn: 'Sacred Inscription & Prana Pratishtha',
      titleHi: 'शुद्ध लेखन एवं विधिपूर्वक प्राण-प्रतिष्ठा',
      descEn: 'Inscribed during an auspicious Muhurat on genuine Himalayan Bhojpatra with Ashtagandha or heavy consecrated copper/silver plate following traditional Beej sequence.',
      descHi: 'शुभ मुहूर्त में प्रामाणिक हिमालयी भोजपत्र पर अष्टगंध से अथवा शुद्ध ताम्र/रजत पत्र पर पारंपरिक बीज क्रम एवं मंत्र-संस्कार के साथ सिद्ध किया जाता है।'
    },
    {
      step: '03',
      titleEn: 'Private Sanctum Placement (Gupt Sthapana)',
      titleHi: 'गोपनीय एवं पवित्र स्थान पर स्थापना',
      descEn: 'True to its name, a Secret Yantra is kept respectfully in a clean, private North-East (Ishan) altar, meditation corner, or personal locker—away from casual display.',
      descHi: 'नाम के अनुरूप इस गुप्त यंत्र को घर के ईशान कोण (उत्तर-पूर्व), निजी पूजा स्थान या सुरक्षित पवित्र कक्ष में गोपनीयता व श्रद्धा के साथ स्थापित किया जाता है।'
    },
    {
      step: '04',
      titleEn: 'Quiet Daily Reverence & Guru Guidance',
      titleHi: 'नित्य शांत स्मरण एवं गुरु-निर्देशित विधि',
      descEn: 'Offer pure incense or a ghee lamp, sit calmly for 3–5 minutes in witness awareness, and follow the personalized activation instructions shared during consultation.',
      descHi: 'नित्य शुद्ध धूप या घी का दीपक प्रज्वलित कर 3–5 मिनट शांत साक्षीभाव से ध्यान करें और परामर्श में बताई गई व्यक्तिगत विधि का पालन करें।'
    }
  ];

  const faqs = [
    {
      qEn: 'Why is this 4×4 Beej Akshara Yantra called a "Special Secret Yantra"?',
      qHi: 'इस 4×4 बीज अक्षर यंत्र को "विशेष गुप्त सिद्ध यंत्र" क्यों कहा जाता है?',
      aEn: 'Unlike widely commercialized numerical squares, this 16-cell Devanagari Beej Akshara matrix belongs to an esoteric Guru-parampara sadhana lineage. Its exact activation sequence, Sankalpa, and placement are kept confidential and tailored individually rather than broadcast publicly.',
      aHi: 'सामान्य प्रचलित अंक यंत्रों के विपरीत यह 16 कोष्ठों का देवनागरी बीज अक्षर यंत्र गुरु-परंपरा की गहन साधना से जुड़ा है। इसकी वास्तविक संकल्प विधि, ऊर्जा संस्कार और स्थापना निर्देश व्यक्तिगत रूप से गोपनीय रखे जाते हैं।'
    },
    {
      qEn: 'Can I print or copy this image directly, or does it require consecration?',
      qHi: 'क्या इस चित्र को सीधे उपयोग किया जा सकता है या प्राण-प्रतिष्ठा आवश्यक है?',
      aEn: 'Viewing the sacred geometry with reverence brings mental peace and focus. However, for formal spiritual installation as a living energized Yantra, traditional inscription on Bhojpatra or pure metal during an auspicious Muhurat with personalized Sankalpa and Prana Pratishtha is recommended.',
      aHi: 'श्रद्धापूर्वक इस पवित्र यंत्र के दर्शन व ध्यान से मन को शांति मिलती है, परंतु पूर्ण ऊर्जावान स्थापना के लिए शुभ मुहूर्त में भोजपत्र या शुद्ध धातु पर व्यक्तिगत संकल्प एवं प्राण-प्रतिष्ठा के साथ सिद्ध किया गया यंत्र ही श्रेष्ठ माना जाता है।'
    },
    {
      qEn: 'Who can benefit from seeking guidance on this Special Secret Yantra?',
      qHi: 'यह विशेष गुप्त यंत्र किन साधकों एवं व्यक्तियों के लिए उपयुक्त है?',
      aEn: 'Spiritual seekers, entrepreneurs, professionals, and families experiencing persistent unseen obstacles, energetic heaviness, restlessness in meditation, or seeking a quiet protective spiritual anchor under Randhir Singh Ji’s guidance.',
      aHi: 'वे आध्यात्मिक साधक, व्यवसायी, पेशेवर और परिवार जो निरंतर अदृश्य बाधाओं, नकारात्मक ऊर्जा के दबाव, ध्यान में अस्थिरता या जीवन में शांत आध्यात्मिक संरक्षण की तलाश में हैं, वे रणधीर सिंह जी से मार्गदर्शन प्राप्त कर सकते हैं।'
    },
    {
      qEn: 'How can I obtain a personally consecrated Special Secret Yantra from Jaipur?',
      qHi: 'जयपुर से व्यक्तिगत रूप से सिद्ध विशेष गुप्त यंत्र कैसे प्राप्त किया जा सकता है?',
      aEn: 'Simply book a consultation or Yantra consecration request using the button below or contact +91-9509593150 on WhatsApp. After reviewing your Date of Birth and intent, your custom-energized Yantra is prepared and shipped safely across India and worldwide.',
      aHi: 'नीचे दिए गए बुकिंग बटन या व्हाट्सएप (+91-9509593150) के माध्यम से अनुरोध भेजें। आपकी जन्मतिथि और संकल्प के विश्लेषण के बाद सिद्ध यंत्र तैयार कर भारत एवं विदेश में सुरक्षित रूप से भेजा जाता है।'
    }
  ];

  const whatsappText = encodeURIComponent(
    'Namaste Randhir Singh Ji, I visited the Special Secret Yantra (4x4 Beej Akshara) page and would like guidance on personal consecration & consultation.'
  );

  return (
    <div className="bg-[#faf6ee] text-stone-900 pb-10 sm:pb-14">
      {/* Sticky Breadcrumb & Quick Yantra Portal Switcher */}
      <div className="bg-white border-b border-amber-200/80 sticky top-14 sm:top-16 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
            <button
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 text-stone-600 hover:text-amber-900 font-semibold transition-colors shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-amber-700" />
              <span>{isHi ? 'मुख्य पृष्ठ' : 'Home'}</span>
            </button>
            <span className="text-stone-300">/</span>
            <span className="font-bold text-amber-950 truncate">
              {isHi ? 'विशेष गुप्त सिद्ध यंत्र (Special Secret Yantra)' : 'Special Secret Yantra (4×4 Beej Akshara)'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none text-[11px] font-medium">
            <button
              onClick={() => onNavigateToPage('special-yantras')}
              className="px-2.5 py-1 rounded-md bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-900 whitespace-nowrap transition-colors cursor-pointer"
            >
              {isHi ? 'विशेष यंत्र' : 'Special Yantras'}
            </button>
            <button
              onClick={() => onNavigateToPage('yantra-healings')}
              className="px-2.5 py-1 rounded-md bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-900 whitespace-nowrap transition-colors cursor-pointer"
            >
              {isHi ? 'यंत्र हीलिंग' : 'Yantra Healings'}
            </button>
            <button
              onClick={() => onNavigateToPage('dob-yantras')}
              className="px-2.5 py-1 rounded-md bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-900 whitespace-nowrap transition-colors cursor-pointer"
            >
              {isHi ? 'जन्मतिथि यंत्र' : 'DOB Yantras'}
            </button>
            <button
              onClick={() => onNavigateToPage('and-more')}
              className="px-2.5 py-1 rounded-md bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-900 whitespace-nowrap transition-colors cursor-pointer"
            >
              {isHi ? 'अन्य उपाय' : 'And More'}
            </button>
          </div>
        </div>
      </div>

      {/* Hero Sanctum Header */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#23140b] via-[#341c0f] to-[#4a2613] text-amber-50 py-10 sm:py-14 border-b-4 border-amber-500/70">
        <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(circle_at_top,_rgba(245,158,11,0.55),_transparent_62%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 bg-amber-500/15 text-amber-200 px-4 py-1.5 rounded-full border border-amber-400/40 text-[11px] sm:text-xs font-bold tracking-widest uppercase mb-4">
            <Lock className="w-3.5 h-3.5 text-amber-300" />
            <span>
              {isHi
                ? '॥ गुप्त सिद्ध 4×4 बीज अक्षर महायंत्र ॥'
                : 'Sacred Esoteric 4×4 Beej Akshara Sanctum'}
            </span>
          </div>

          <h1 className="font-sacred text-3xl sm:text-5xl lg:text-6xl font-black text-amber-100 tracking-tight leading-tight">
            {isHi ? 'विशेष गुप्त सिद्ध यंत्र' : 'Special Secret Yantra'}
          </h1>

          <p className="font-sacred text-base sm:text-xl font-semibold text-amber-300 mt-3 max-w-3xl mx-auto">
            {isHi
              ? '16 कोष्ठों का दुर्लभ देवनागरी बीज-अक्षर महायंत्र · श्रीविद्या, शांभवी एवं प्रति-प्रसव साधना परंपरा से प्रेरित'
              : 'Rare 16-Chamber Sacred Devanagari Beej Akshara Matrix · Preserved in Sri Vidya, Shambhavi & Prati-Prasav Lineage'}
          </p>

          <p className="text-xs sm:text-sm md:text-base text-amber-100/80 mt-4 max-w-3xl mx-auto leading-relaxed">
            {isHi
              ? 'अंक ज्योतिष विशेषज्ञ एवं आध्यात्मिक हीलर रणधीर सिंह जी (जयपुर) द्वारा संरक्षित यह विशेष गुप्त यंत्र सूक्ष्म ऊर्जा सुरक्षा, अवचेतन मन की शुद्धि, अदृश्य बाधाओं के निवारण और शांत आध्यात्मिक संतुलन के लिए एक अत्यंत प्रभावशाली वैदिक-तांत्रिक ज्यामितीय माध्यम है।'
              : 'Preserved by Vedic Numerologist & Spiritual Healer Randhir Singh (Jaipur), this Special Secret Yantra unites 16 consecrated Devanagari seed syllables into a single harmonious 4×4 grid—dedicated to subtle energetic shielding, subconscious clarity, and silent spiritual elevation.'}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() =>
                onOpenBooking('Special Secret Yantra (4×4 Beej Akshara Consecration)', '₹5,100')
              }
              className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-extrabold px-6 py-3 rounded-xl text-xs sm:text-sm shadow-lg shadow-black/30 transition-all active:scale-95 cursor-pointer"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>
                {isHi
                  ? 'व्यक्तिगत सिद्ध गुप्त यंत्र हेतु अनुरोध करें'
                  : 'Request Personally Consecrated Secret Yantra'}
              </span>
            </button>

            <a
              href={`https://wa.me/919509593150?text=${whatsappText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-emerald-700/90 hover:bg-emerald-600 text-white font-bold px-5 py-3 rounded-xl text-xs sm:text-sm border border-emerald-400/40 shadow-md transition-all"
            >
              <MessageCircle className="w-4 h-4 text-emerald-200" />
              <span>{isHi ? 'व्हाट्सएप मार्गदर्शन: +91-9509593150' : 'WhatsApp Guidance: +91-9509593150'}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Main Showcase: Original Sacred Plate + Interactive 4x4 Beej Akshara Matrix */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Authentic Original Sacred Yantra Plate */}
          <div className="lg:col-span-6 bg-white rounded-3xl border-2 border-amber-300/90 p-5 sm:p-7 shadow-xl">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-amber-800 block">
                  {isHi ? 'मूल प्रामाणिक यंत्र दर्शन' : 'Authentic Sacred Yantra Plate'}
                </span>
                <h2 className="font-sacred text-xl sm:text-2xl font-black text-stone-900">
                  {isHi ? 'विशेष गुप्त 4×4 बीज अक्षर यंत्र' : 'Original 4×4 Secret Beej Yantra'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsZoomOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-bold border border-amber-300 transition-colors cursor-pointer shrink-0"
              >
                <ZoomIn className="w-3.5 h-3.5" />
                <span>{isHi ? 'पूर्ण दर्शन' : 'Full View'}</span>
              </button>
            </div>

            {/* Temple-Framed Yantra Plate */}
            <div
              onClick={() => setIsZoomOpen(true)}
              className="group relative cursor-pointer rounded-2xl p-3 sm:p-4 bg-gradient-to-br from-[#3b2113] via-[#5a331d] to-[#2c170d] border-2 border-amber-400/70 shadow-2xl"
            >
              <div className="rounded-xl overflow-hidden bg-[#f4efe7] border border-amber-200/70">
                <img
                  src="/assets/aistudio/Yatra_52d10249.jpeg"
                  alt={
                    isHi
                      ? 'विशेष गुप्त सिद्ध 4×4 बीज अक्षर यंत्र — रणधीर सिंह जयपुर'
                      : 'Special Secret 4x4 Beej Akshara Yantra — Numerologist & Healer Randhir Singh Jaipur'
                  }
                  className="w-full h-auto object-contain block group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-amber-200/90 px-1">
                <span className="font-sacred font-semibold">
                  {isHi ? '॥ श्रीविद्या · शांभवी · प्रति-प्रसव साधना ॥' : 'Sri Vidya · Shambhavi · Prati-Prasav'}
                </span>
                <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                  <ZoomIn className="w-3 h-3" />
                  {isHi ? 'बड़ा देखने के लिए क्लिक करें' : 'Click to enlarge'}
                </span>
              </div>
            </div>

            {/* Sanctity & Privacy Note */}
            <div className="mt-5 p-4 rounded-2xl bg-amber-50/90 border border-amber-200 text-xs text-stone-700 leading-relaxed flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
              <div>
                <strong className="text-amber-950 block mb-0.5">
                  {isHi ? 'आध्यात्मिक मर्यादा एवं गोपनीयता निर्देश' : 'Sacred Lineage & Consecration Note'}
                </strong>
                {isHi
                  ? 'यह 16-कोष्ठीय बीज अक्षर यंत्र शुद्ध श्रद्धा और गुरु-मार्गदर्शन में स्थापित किया जाता है। व्यक्तिगत संकल्प, शुभ मुहूर्त एवं प्राण-प्रतिष्ठा के बाद ही इसे धारण या पूजा स्थान में स्थापित करना श्रेष्ठ होता है।'
                  : 'This 16-chamber Devanagari Beej Yantra is honored with quiet reverence and confidentiality. Exact personal activation Sankalpa, direction, and daily observance are guided individually by Randhir Singh Ji.'}
              </div>
            </div>
          </div>

          {/* Right: Interactive 4x4 Sacred Beej Matrix Explorer */}
          <div className="lg:col-span-6 bg-white rounded-3xl border-2 border-amber-300/90 p-5 sm:p-7 shadow-xl space-y-6">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-800 inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>{isHi ? 'इंटरएक्टिव 16-कोष्ठीय बीज संरचना' : 'Interactive 16-Chamber Beej Matrix'}</span>
              </span>
              <h2 className="font-sacred text-xl sm:text-2xl font-black text-stone-900 mt-1">
                {isHi ? 'बीज अक्षर स्पंदन को समझें' : 'Explore the 4×4 Sacred Beej Structure'}
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 mt-1">
                {isHi
                  ? 'नीचे दिए गए किसी भी कोष्ठ (बीज अक्षर) पर क्लिक करें — उसके सभी समान स्थान हाइलाइट होंगे और उसका तात्त्विक अर्थ दिखेगा:'
                  : 'Tap any chamber below to highlight matching seed syllables across the 4×4 grid and inspect its spiritual tattva resonance:'}
              </p>
            </div>

            {/* Interactive 4x4 Grid */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#f8f1e4] via-[#fdfaf3] to-amber-100/60 border-2 border-[#6e3d23]/40">
              <div className="grid grid-cols-4 gap-2 sm:gap-3 max-w-md mx-auto">
                {SECRET_YANTRA_MATRIX.map((row, rIdx) =>
                  row.map((beej, cIdx) => {
                    const isActive = selectedBeej === beej;
                    return (
                      <button
                        key={`${rIdx}-${cIdx}`}
                        type="button"
                        onClick={() => setSelectedBeej(beej)}
                        className={`aspect-square rounded-xl flex flex-col items-center justify-center border-2 transition-all cursor-pointer select-none ${
                          isActive
                            ? 'bg-gradient-to-br from-[#5a2810] via-[#7c3716] to-[#421b09] text-amber-100 border-amber-400 shadow-lg scale-[1.03] ring-2 ring-amber-400/70'
                            : 'bg-[#fdfbf7] hover:bg-amber-50 text-[#532914] border-[#6e3d23]/45 hover:border-amber-600 shadow-2xs'
                        }`}
                        title={`${beej} (${BEEJ_DIRECTORY[beej]?.translit || ''})`}
                      >
                        <span className="text-2xl sm:text-3xl font-bold leading-none">{beej}</span>
                        <span
                          className={`text-[10px] font-mono mt-1 ${
                            isActive ? 'text-amber-300 font-bold' : 'text-stone-400'
                          }`}
                        >
                          {BEEJ_DIRECTORY[beej]?.translit}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Unique Beej Filter Chips */}
              <div className="mt-4 pt-3 border-t border-amber-200/80 flex flex-wrap items-center justify-center gap-1.5">
                {Object.values(BEEJ_DIRECTORY).map((item) => {
                  const active = selectedBeej === item.syllable;
                  return (
                    <button
                      key={item.syllable}
                      type="button"
                      onClick={() => setSelectedBeej(item.syllable)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                        active
                          ? 'bg-amber-900 text-amber-100 border-amber-700 shadow-xs'
                          : 'bg-white text-stone-700 border-stone-200 hover:border-amber-400'
                      }`}
                    >
                      {item.syllable}{' '}
                      <span className={active ? 'text-amber-300' : 'text-stone-400'}>
                        ×{item.occurrences}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Beej Explanation Card */}
            <div className="rounded-2xl bg-gradient-to-br from-[#2a170c] to-[#3f2212] text-amber-50 p-5 border border-amber-500/40 shadow-md">
              <div className="flex items-center justify-between gap-3 mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-2xl font-bold text-amber-200">
                    {activeBeejInfo.syllable}
                  </div>
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-wider text-amber-300">
                      Beej Akshara · {activeBeejInfo.translit} ({activeBeejInfo.occurrences}{' '}
                      {isHi ? 'स्थान' : activeBeejInfo.occurrences > 1 ? 'Chambers' : 'Chamber'})
                    </div>
                    <h3 className="font-sacred font-bold text-base sm:text-lg text-white">
                      {isHi ? activeBeejInfo.titleHi : activeBeejInfo.titleEn}
                    </h3>
                  </div>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-amber-100/85 leading-relaxed">
                {isHi ? activeBeejInfo.descHi : activeBeejInfo.descEn}
              </p>
            </div>

            {/* Quick Facts Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200">
                <div className="font-bold text-stone-900 flex items-center gap-1.5 mb-1">
                  <Compass className="w-3.5 h-3.5 text-amber-700" />
                  <span>{isHi ? 'स्थापना दिशा' : 'Recommended Placement'}</span>
                </div>
                <p className="text-stone-600">
                  {isHi
                    ? 'ईशान कोण (उत्तर-पूर्व), निजी पूजा मंदिर या शांत साधना स्थल (परामर्श अनुसार)।'
                    : 'North-East (Ishan Kona), private Home Mandir, or quiet personal meditation altar.'}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200">
                <div className="font-bold text-stone-900 flex items-center gap-1.5 mb-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-700" />
                  <span>{isHi ? 'शुभ मुहूर्त व माध्यम' : 'Consecration Formats'}</span>
                </div>
                <p className="text-stone-600">
                  {isHi
                    ? 'अष्टगंध भोजपत्र, शुद्ध ताम्र-पत्र, अथवा विशेष व्यक्तिगत रजत कवच।'
                    : 'Himalayan Bhojpatra with Ashtagandha, Heavy Copper Plate, or Silver Kavach.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Spiritual & Energetic Dimensions */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="text-center max-w-3xl mx-auto mb-7">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-[11px] font-bold uppercase tracking-widest border border-amber-300 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-700" />
            <span>{isHi ? 'आध्यात्मिक प्रभाव एवं उद्देश्य' : 'Sacred Energetic Dimensions'}</span>
          </div>
          <h2 className="font-sacred text-2xl sm:text-3xl font-black text-stone-900">
            {isHi
              ? 'विशेष गुप्त यंत्र के चार प्रमुख आयाम'
              : 'Four Core Dimensions of the Special Secret Yantra'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {coreDimensions.map((dim, idx) => {
            const Icon = dim.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-6 border border-amber-200/90 shadow-sm hover:shadow-md hover:border-amber-400 transition-all flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-100 to-amber-200 border border-amber-300 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-amber-900" />
                </div>
                <div>
                  <h3 className="font-sacred font-bold text-base sm:text-lg text-stone-900">
                    {isHi ? dim.titleHi : dim.titleEn}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 mt-1.5 leading-relaxed">
                    {isHi ? dim.descHi : dim.descEn}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4-Step Consecration & Observance Protocol */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-3xl border-2 border-amber-300/80 p-6 sm:p-8 shadow-lg">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 pb-5 border-b border-amber-100">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-800 inline-flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                <span>{isHi ? 'प्रामाणिक स्थापना व साधना विधि' : 'Authentic Consecration & Observance Protocol'}</span>
              </span>
              <h2 className="font-sacred text-2xl sm:text-3xl font-black text-stone-900 mt-1">
                {isHi
                  ? 'रणधीर सिंह जी द्वारा गुप्त यंत्र संस्कार प्रक्रिया'
                  : 'How Your Secret Yantra Is Prepared & Consecrated'}
              </h2>
            </div>
            <span className="text-xs font-semibold text-amber-900 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200 self-start md:self-auto">
              {isHi ? 'जयपुर केंद्र से विश्वभर में उपलब्ध' : 'Consecrated in Jaipur · Worldwide Delivery'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ritualSteps.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl bg-[#fcf9f2] border border-amber-200/80 p-5 flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-2xl font-black text-amber-700/60">{item.step}</span>
                  <h3 className="font-sacred font-bold text-sm sm:text-base text-stone-900 mt-2">
                    {isHi ? item.titleHi : item.titleEn}
                  </h3>
                  <p className="text-xs text-stone-600 mt-2 leading-relaxed">
                    {isHi ? item.descHi : item.descEn}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Available Formats + CTA Banner */}
          <div className="mt-7 p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#26150b] via-[#3c2010] to-[#26150b] text-amber-50 border border-amber-500/50 flex flex-col lg:flex-row items-center justify-between gap-5">
            <div className="space-y-2 text-center lg:text-left">
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                {[
                  isHi ? '★ अष्टगंध हिमालयी भोजपत्र' : '★ Himalayan Bhojpatra (Ashtagandha)',
                  isHi ? '★ शुद्ध ताम्र-पत्र' : '★ Heavy Pure Copper Plate',
                  isHi ? '★ व्यक्तिगत रजत कवच' : '★ Energized Silver Kavach'
                ].map((fmt) => (
                  <span
                    key={fmt}
                    className="text-[11px] font-semibold bg-amber-500/15 text-amber-200 px-2.5 py-1 rounded-md border border-amber-400/35"
                  >
                    {fmt}
                  </span>
                ))}
              </div>
              <h3 className="font-sacred text-lg sm:text-xl font-bold text-amber-100">
                {isHi
                  ? 'अपने नाम व जन्मतिथि के संकल्प से सिद्ध विशेष गुप्त यंत्र प्राप्त करें'
                  : 'Order Your Individually Consecrated Special Secret Yantra'}
              </h3>
              <p className="text-xs text-amber-200/80 max-w-2xl">
                {isHi
                  ? 'प्रत्येक यंत्र के साथ स्थापना दिशा, शुभ समय और सरल दैनिक साधना मार्गदर्शिका प्रदान की जाती है।'
                  : 'Each consecrated Yantra includes personalized Vastu placement instructions, auspicious Muhurat timing, and a confidential observance guide.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2.5 shrink-0 w-full lg:w-auto">
              <button
                onClick={() =>
                  onOpenBooking('Special Secret Yantra (4×4 Beej Akshara Consecration)', '₹5,100')
                }
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-extrabold px-5 py-3 rounded-xl text-xs sm:text-sm shadow-md transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isHi ? 'सिद्ध यंत्र बुक करें' : 'Book Consecrated Yantra'}</span>
              </button>
              <button
                onClick={() =>
                  onOpenBooking('Personal Consultation for Special Secret Yantra', '₹2,100')
                }
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-amber-100 font-bold px-5 py-3 rounded-xl text-xs sm:text-sm border border-amber-400/40 transition-all cursor-pointer"
              >
                <span>{isHi ? 'परामर्श लें' : 'Consult Randhir Singh Ji'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <h2 className="font-sacred text-xl sm:text-2xl font-black text-stone-900 text-center mb-5">
          {isHi ? 'विशेष गुप्त यंत्र से जुड़े सामान्य प्रश्न' : 'Frequently Asked Questions · Special Secret Yantra'}
        </h2>
        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-amber-200/90 overflow-hidden shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-3 font-bold text-xs sm:text-sm text-stone-900 hover:bg-amber-50/60 transition-colors cursor-pointer"
                >
                  <span>{isHi ? faq.qHi : faq.qEn}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-amber-700 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-amber-700 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 pt-1 text-xs sm:text-sm text-stone-600 leading-relaxed border-t border-amber-100">
                    {isHi ? faq.aHi : faq.aEn}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Fullscreen Darshan Zoom Modal */}
      {isZoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsZoomOpen(false)}
        >
          <div
            className="relative max-w-2xl w-full bg-[#24130a] rounded-3xl border-2 border-amber-400/70 p-4 sm:p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 mb-3">
              <div>
                <h3 className="font-sacred font-bold text-amber-100 text-base sm:text-lg">
                  {isHi ? 'विशेष गुप्त सिद्ध 4×4 बीज अक्षर यंत्र' : 'Special Secret 4×4 Beej Akshara Yantra'}
                </h3>
                <p className="text-[11px] text-amber-300/80">
                  Numerologist &amp; Healer · Randhir Singh | Jaipur
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsZoomOpen(false)}
                className="p-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-200 border border-amber-500/40 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-2xl overflow-hidden border border-amber-300/60 bg-[#f4efe7]">
              <img
                src="/assets/aistudio/Yatra_52d10249.jpeg"
                alt="Special Secret 4x4 Beej Akshara Yantra Full View"
                className="w-full max-h-[75vh] object-contain mx-auto block"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
