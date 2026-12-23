// Page content. Sources are listed in README.md.
const DOCS = 'https://psynetdev.gitlab.io/PsyNet/';
const PAPERS = [ // [title, year, published in, link, disciplines, authors]; each one is in the PsyNet docs or names PsyNet in its text
  ["Hybrid human–AI societies balance creativity and diversity", 2026, "PNAS", "https://doi.org/10.1073/pnas.2610278123", ["Groups and culture", "AI and machine learning"], ["Shota Shiiku", "Raja Marjieh", "Thomas L. Griffiths", "Manuel Anglada-Tort", "Nori Jacoby"]],
  ["One test, many tongues: surveying language proficiency across the globe", 2026, "PNAS", "https://doi.org/10.1073/pnas.2420179123", ["Speech and language", "Methods"], ["Pol van Rijn", "Yue Sun", "Harin Lee", "Raja Marjieh", "Ilia Sucholutsky", "Francesca Lanzarini", "Elisabeth André", "Nori Jacoby"]],
  ["Commonality and variation in mental representations of music revealed by a cross-cultural comparison of rhythm priors in 15 countries", 2024, "Nature Human Behaviour", "https://doi.org/10.1038/s41562-023-01800-9", ["Music", "Groups and culture"], ["Nori Jacoby", "Rainer Polak", "Jessica Adrienne Grahn", "Daniel J. Cameron", "Kyung Myun Lee", "Ricardo A. Godoy", "Eduardo A. Undurraga", "Tomás Huanca", "Timon Heiko Thalwitzer", "Noumouké Doumbia", "Daniel S. Goldberg", "Elizabeth Hellmuth Margulis", "Patrick C. M. Wong", "Luis Jure", "Martín Rocamora", "Shinya Fujii", "Patrick E. Savage", "Jun Ajimi", "Rei Konno", "Sho Oishi", "Kelly Jakubowski", "André Holzapfel", "Esra Mungan", "Ece Kaya", "Preeti Rao", "Mattur Ananthanarayana Rohit", "Suvarna Alladi", "Bronwyn Tarr", "Manuel Anglada-Tort", "Peter M. C. Harrison", "Malinda J. McPherson", "Sophie Dolan", "Alex Durango", "Josh H. McDermott"]],
  ["Timbral effects on consonance disentangle psychoacoustic mechanisms and suggest perceptual origins for musical scales", 2024, "Nature Communications", "https://doi.org/10.1038/s41467-024-45812-z", ["Music"], ["Raja Marjieh", "Peter M. C. Harrison", "Harin Lee", "Fotini Deligiannaki", "Nori Jacoby"]],
  ["Large-scale iterated singing experiments reveal oral transmission mechanisms underlying music evolution", 2023, "Current Biology", "https://doi.org/10.1016/j.cub.2023.02.070", ["Music", "Groups and culture"], ["Manuel Anglada-Tort", "Peter M. C. Harrison", "Harin Lee", "Nori Jacoby"]],
  ["Gibbs sampling with people", 2020, "NeurIPS", "https://arxiv.org/abs/2008.02595", ["Methods", "AI and machine learning"], ["Peter M. C. Harrison", "Raja Marjieh", "Federico G Adolfi", "Pol van Rijn", "Manuel Anglada-Tort", "Ofer Tchernichovski", "Pauline Larrouy-Maestri", "Nori Jacoby"]],
  ["Characterizing similarities and divergences in conversational tones in humans and LLMs by sampling with people", 2024, "ACL", "https://doi.org/10.18653/v1/2024.acl-long.565", ["Speech and language", "AI and machine learning"], ["Dun-Ming Huang", "Pol van Rijn", "Ilia Sucholutsky", "Raja Marjieh", "Nori Jacoby"]],
  ["Giving robots a voice: human-in-the-loop voice creation and open-ended labeling", 2024, "CHI", "https://doi.org/10.1145/3613904.3642038", ["Speech and language", "AI and machine learning"], ["Pol van Rijn", "Silvan Mertes", "Kathrin Janowski", "Katharina Weitz", "Nori Jacoby", "Elisabeth André"]],
  ["Words are all you need? Language as an approximation for human similarity judgments", 2023, "ICLR", "https://arxiv.org/abs/2206.04105", ["Speech and language", "AI and machine learning"], ["Raja Marjieh", "Pol van Rijn", "Ilia Sucholutsky", "Theodore R. Sumers", "Harin Lee", "Thomas L. Griffiths", "Nori Jacoby"]],
  ["Incentivizing free riders improves collective intelligence in social dilemmas", 2023, "PNAS", "https://doi.org/10.1073/pnas.2311497120", ["Groups and culture"], ["Ofer Tchernichovski", "Seth Frey", "Nori Jacoby", "Dalton Conley"]],
  ["Modeling individual differences in chord pleasantness judgments", 2026, "Psychology of Aesthetics, Creativity, and the Arts", "https://doi.org/10.1037/aca0000836", ["Music"], ["Joshua Frank", "Peter M. C. Harrison"]],
  ["GlobalTap: globally diverse beat tracking benchmark via crowdsourced tapping", 2026, "ISMIR", "https://arxiv.org/abs/2611.11137", ["Music", "AI and machine learning"], ["William T. Botticelli-Wells", "Manuel Anglada-Tort", "Elif Çelen", "Rena Far", "Harin Lee", "Peter M. C. Harrison", "Nori Jacoby"]],
  ["An experimental method to study opinion diffusion in human-AI hybrid societies", 2026, "CogSci", "https://arxiv.org/abs/2605.09197", ["Groups and culture", "AI and machine learning"], ["Léna Gaubert", "Rémi Devaux", "Elif Çelen", "Raja Marjieh", "Diana Mangalagiu", "Antoine Jardin", "Nori Jacoby"]],
  ["Active inference with people: a general approach to real-time adaptive experiments", 2026, "arXiv", "https://arxiv.org/abs/2603.29003", ["Methods"], ["Lucas Gautheron", "Nori Jacoby", "Peter M. C. Harrison"]],
  ["What is the role for humans in creative writing? Creativity and diversity in human-AI collaboration", 2026, "arXiv", "https://arxiv.org/abs/2610.37916", ["Groups and culture", "AI and machine learning", "Speech and language"], ["Chenyi Li", "Haoyu Hu", "Raja Marjieh", "Katherine M. Collins", "Max Kreminski", "Ilia Sucholutsky", "Dalton Conley", "Nori Jacoby"]],
  ["Why human guidance matters in collaborative vibe coding", 2026, "arXiv", "https://arxiv.org/abs/2602.10473", ["Groups and culture", "AI and machine learning"], ["Haoyu Hu", "Raja Marjieh", "Katherine M. Collins", "Chenyi Li", "Thomas L. Griffiths", "Ilia Sucholutsky", "Nori Jacoby"]],
  ["Human-AI synergy supports collective creative search", 2026, "arXiv", "https://arxiv.org/abs/2602.10001", ["Groups and culture", "AI and machine learning"], ["Chenyi Li", "Raja Marjieh", "Haoyu Hu", "Mark Steyvers", "Katherine M. Collins", "Ilia Sucholutsky", "Nori Jacoby"]],
  ["Popularity feedback constrains innovation in cultural markets", 2026, "arXiv", "https://arxiv.org/abs/2602.09997", ["Groups and culture", "Vision and aesthetics"], ["Lucas Gautheron", "Raja Marjieh", "Dalton Conley", "Seth Frey", "Hannah Rubin", "Mike D. Schneider", "Ofer Tchernichovski", "Nori Jacoby"]],
  ["GlobalMood: a cross-cultural benchmark for music emotion recognition", 2025, "ISMIR", "https://arxiv.org/abs/2505.09539", ["Music", "AI and machine learning"], ["Harin Lee", "Elif Çelen", "Peter M. C. Harrison", "Manuel Anglada-Tort", "Pol van Rijn", "Minsu Park", "Marc Schönwiesner", "Nori Jacoby"]],
  ["Visual and auditory aesthetic preferences across cultures", 2025, "CogSci", "https://arxiv.org/abs/2502.14439", ["Vision and aesthetics", "Music"], ["Harin Lee", "Eline Van Geert", "Elif Çelen", "Raja Marjieh", "Pol van Rijn", "Minsu Park", "Nori Jacoby"]],
  ["Are expressions for music emotions the same across cultures?", 2025, "CogSci", "https://escholarship.org/uc/item/6bg3n8ft", ["Music", "Speech and language"], ["Elif Çelen", "Pol van Rijn", "Harin Lee", "Nori Jacoby"]],
  ["The dynamics of collective creativity in human-AI hybrid societies", 2025, "CogSci", "https://escholarship.org/uc/item/1zd2k858", ["Groups and culture", "AI and machine learning"], ["Shota Shiiku", "Raja Marjieh", "Manuel Anglada-Tort", "Nori Jacoby"]],
  ["Characterizing the interaction of cultural evolution mechanisms in experimental social networks", 2025, "CogSci", "https://escholarship.org/uc/item/7dn349xt", ["Groups and culture"], ["Raja Marjieh", "Manuel Anglada-Tort", "Thomas L. Griffiths", "Nori Jacoby"]],
  ["How constraints on editing affects cultural evolution", 2025, "CogSci", "https://escholarship.org/uc/item/1b000770", ["Groups and culture"], ["Ofer Tchernichovski", "Eitan Globerson", "Peter M. C. Harrison", "Nori Jacoby"]],
  ["Reasoning within and between collective action problems", 2025, "CogSci", "https://escholarship.org/uc/item/6x84c4z4", ["Groups and culture"], ["Ofer Tchernichovski", "Seth Frey", "Dalton Conley", "Nori Jacoby"]],
  ["Institutional preferences in the laboratory", 2025, "CogSci", "https://escholarship.org/uc/item/3h39r0th", ["Groups and culture"], ["Qiankun Zhong", "Nori Jacoby", "Ofer Tchernichovski", "Seth Frey"]],
  ["Large language models predict human sensory judgments across six modalities", 2024, "Scientific Reports", "https://doi.org/10.1038/s41598-024-72071-1", ["AI and machine learning", "Speech and language"], ["Raja Marjieh", "Ilia Sucholutsky", "Pol van Rijn", "Nori Jacoby", "Thomas L. Griffiths"]],
  ["Perceptual (but not acoustic) features predict singing voice preferences", 2024, "Scientific Reports", "https://doi.org/10.1038/s41598-024-58924-9", ["Music"], ["Camila Bruder", "David Poeppel", "Pauline Larrouy-Maestri"]],
  ["The universal law of generalization holds for naturalistic stimuli", 2024, "Journal of Experimental Psychology: General", "https://doi.org/10.1037/xge0001533", ["Vision and aesthetics"], ["Raja Marjieh", "Nori Jacoby", "Joshua C. Peterson", "Thomas L. Griffiths"]],
  ["Studying the effect of globalization on color perception using multilingual online recruitment and large language models", 2024, "CogSci", "https://escholarship.org/uc/item/4hs755zz", ["Vision and aesthetics", "Speech and language"], ["Jakob Niedermann", "Ilia Sucholutsky", "Raja Marjieh", "Elif Çelen", "Thomas L. Griffiths", "Nori Jacoby", "Pol van Rijn"]],
  ["Using Gibbs sampling with people to characterize perceptual and aesthetic evaluations in multidimensional visual stimulus space", 2024, "CogSci", "https://escholarship.org/uc/item/1pc8k7ch", ["Vision and aesthetics"], ["Eline Van Geert", "Nori Jacoby"]],
  ["On the informativeness of supervision signals", 2023, "UAI", "https://arxiv.org/abs/2211.01407", ["AI and machine learning"], ["Ilia Sucholutsky", "Ruairidh M. Battleday", "Katherine M. Collins", "Raja Marjieh", "Joshua C. Peterson", "Pulkit Singh", "Umang Bhatt", "Nori Jacoby", "Adrian Weller", "Thomas L. Griffiths"]],
  ["Bridging the prosody GAP: genetic algorithm with people to efficiently sample emotional prosody", 2022, "CogSci", "https://escholarship.org/uc/item/59q714w6", ["Speech and language", "Methods"], ["Pol van Rijn", "Harin Lee", "Nori Jacoby"]],
  ["VoiceMe: personalized voice generation in TTS", 2022, "Interspeech", "https://arxiv.org/abs/2203.15379", ["Speech and language", "AI and machine learning"], ["Pol van Rijn", "Silvan Mertes", "Dominik Schiller", "Piotr Dura", "Hubert Siuzdak", "Peter M. C. Harrison", "Elisabeth André", "Nori Jacoby"]],
  ["Predicting human similarity judgments using large language models", 2022, "CogSci", "https://escholarship.org/uc/item/7mz2c7k4", ["AI and machine learning", "Speech and language"], ["Raja Marjieh", "Ilia Sucholutsky", "Theodore R. Sumers", "Nori Jacoby", "Thomas L. Griffiths"]],
  ["Studying the effect of oral transmission on melodic structure using online iterated singing experiments", 2022, "CogSci", "https://escholarship.org/uc/item/3567q2vf", ["Music", "Groups and culture"], ["Manuel Anglada-Tort", "Peter M. C. Harrison", "Nori Jacoby"]],
  ["Cross-cultural mood perception in pop songs and its alignment with mood detection algorithms", 2021, "ISMIR", "https://arxiv.org/abs/2108.00768", ["Music", "AI and machine learning"], ["Harin Lee", "Frank Höger", "Marc Schönwiesner", "Minsu Park", "Nori Jacoby"]],
  ["Exploring emotional prototypes in a high dimensional TTS latent space", 2021, "Interspeech", "https://arxiv.org/abs/2105.01891", ["Speech and language", "AI and machine learning"], ["Pol van Rijn", "Silvan Mertes", "Dominik Schiller", "Peter M. C. Harrison", "Pauline Larrouy-Maestri", "Elisabeth André", "Nori Jacoby"]]
];

// Simulated chord ratings: [intervals, mean, 95% half-width, dissonant intervals]
const CHORDS = [["0-10-11",1.94,.31,3],["0-1-7",2.49,.33,2],["0-6-10",2.66,.33,2],["0-6-11",2.69,.38,2],["0-2-3",2.74,.44,2],["0-1-3",2.8,.45,2],["0-1-10",2.91,.41,2],["0-1-2",2.97,.41,3],["0-2-4",2.97,.34,2],["0-6-8",3,.42,2],["0-8-10",3,.34,2],["0-4-10",3,.34,2],["0-3-11",3.03,.35,1],["0-6-7",3.03,.41,2],["0-5-11",3.06,.34,2],["0-9-10",3.06,.42,2],["0-5-7",3.14,.39,1],["0-5-6",3.29,.38,2],["0-7-9",3.34,.39,1],["0-2-5",3.37,.38,1],["0-3-10",3.37,.41,1],["0-6-9",3.51,.32,1],["0-3-4",3.51,.44,1],["0-2-10",3.63,.39,2],["0-7-8",3.77,.39,1],["0-1-4",3.83,.39,1],["0-1-5",3.86,.42,1],["0-4-5",3.91,.4,1],["0-7-10",3.94,.32,1],["0-7-11",3.97,.39,1],["0-3-6",4.03,.39,1],["0-4-11",4.11,.42,1],["0-2-7",4.2,.3,1],["0-2-9",4.26,.44,1],["0-8-9",4.26,.36,1],["0-1-9",4.31,.34,1],["0-4-9",4.49,.3,0],["0-5-9",4.8,.31,0],["0-4-7",4.97,.35,0],["0-5-8",5.43,.37,0]];


const SLOW = [['See what it is like', 'introduction/what_its_like.html'], ['Set up your computer', 'install.html'], ['Describe your first study', 'quickstart.html'], ['Learn to read an audit', 'test/audits.html']];
const FAST = [['Quickstart', 'quickstart.html'], ['Design a chain', 'code/writing_a_chain_experiment.html'], ['Connect participants live', 'code/multiplayer/realtime_interaction.html'], ['Go live', 'deploy/running_a_study.html']];
const CODE = `timeline = Timeline(
    study_consent(),
    VolumeCalibration(),
    HugginsHeadphoneTest(),
    instructions(),
    PracticeTrial.cue(PRACTICE_CHORD),
    StaticTrialMaker(
        id_="chord_ratings",
        trial_class=ChordTrial,
        nodes=nodes,
        target_trials_per_node=160,
    ),
    BasicDemography(),
)`;

const REPO = 'https://gitlab.com/PsyNetDev/PsyNet/-/tree/master/demos/';
const AUDITS_URL = 'https://psynetdev.gitlab.io/example-audits/';
// [path, name, what participants do, kind]
const DEMOS = [
  ['experiments/gibbs', 'Gibbs sampling with people', 'Tune one colour channel at a time until it matches a word.', 'Chains'],
  ['experiments/chatroom_simple', 'Chatroom', 'Two participants discuss a topic.', 'Groups'],
  ['experiments/tapping_iterated', 'Iterated tapping', 'Tap a rhythm. Your taps become the next rhythm.', 'Recording'],
  ['experiments/create_and_rate/basic', 'Create and rate', 'Some describe a picture, others judge the descriptions.', 'Create and rate'],
  ['experiments/unity_autoplay', 'Unity game', 'A WebGL game embedded in the timeline.', 'Groups'],
  ['experiments/staircase_pitch_discrimination', 'Pitch staircase', 'Harder when you are right, easier when you are not.', 'Adaptive'],
  ['experiments/vertical_processing', 'Sing the chord', 'Hear a chord, sing its notes back, get scored on the server.', 'Recording'],
  ['experiments/create_and_rate/robot_voice', 'Robot voice', 'Shape a voice to fit a robot, then let others choose.', 'Create and rate'],
  ['experiments/mcmcp', 'MCMC with people', 'Each choice becomes the next state of the chain.', 'Chains'],
  ['experiments/rock_paper_scissors', 'Rock, paper, scissors', 'Scored rounds for two, with a chat after each.', 'Groups'],
  ['experiments/language_tests', 'Language tests', 'Check proficiency before the main task.', 'Languages'],
  ['experiments/imitation_chain', 'Number memory chain', 'Remember a number and pass it on.', 'Chains'],
  ['pipelines/simple_rating', 'Rate your stimuli', 'Point it at a folder of sounds and collect ratings.', 'Rating'],
  ['pipelines/similarity', 'Similarity judgements', 'How alike are these two sounds?', 'Rating'],
  ['experiments/translation', 'Translated study', 'The same pages, shown in German.', 'Languages'],
  ['experiments/create_and_rate/picnic', 'Guess the rule', 'Infer a hidden rule, then rate the guesses of others.', 'Create and rate'],
  ['features/trial_cue_adaptive', 'Adaptive trials', 'A small example of choosing the next trial from the last.', 'Adaptive'],
  ['pipelines/tapping', 'Tap to the music', 'Calibrate, then tap along to metronomes and songs.', 'Recording'],
];

// Real pages: the headphone test as translated in PsyNet's locale files [question, next, play]
const PAGES = {
  en: ["Which sound is different from the other two: 1, 2, or 3?", "Next", "Play"],
  ja: ["他の2つと異なる音はどれですか: 1, 2, 3?", "次へ", "再生"],
  am: ["የተለየው ድምፅ የትኛው ነው: 1፣ 2፣ ወይም 3?", "ቀጥሎ", "ክፈት"],
  ar: ["أي صوت يختلف عن الصوتين الآخرين: 1، 2، أو 3؟", "التالي", "تشغيل"],
  hi: ["कौन सी ध्वनि अन्य दो से भिन्न है: 1, 2, या 3?", "अगला", "चलाएं"],
  ko: ["세 개의 소리 중 다른 두 개와 다른 소리는 무엇입니까? 1, 2, 또는 3?", "다음", "재생"],
  km: ["សំឡេង​ណាខុសពីសំឡេងផ្សេងទៀតពីរឃ្លា: 1, 2, ឬ 3?", "បន្ទាប់", "លេង"],
  ta: ["மற்ற இரண்டு ஒலிகளிலிருந்து வேறுபடும் ஒலி எது: 1, 2, அல்லது 3?", "அடுத்தது", "பிளே"],
  zh: ["哪种声音与其他两个不同：1、2或3？", "下一步", "播放"],
  el: ["Ποιος ήχος είναι διαφορετικός από τους άλλους δύο: 1, 2 ή 3;", "Επόμενο", "Παίξε"],
  th: ["เสียงใดแตกต่างจากอีกสองเสียง: 1, 2 หรือ 3?", "ถัดไป", "เล่น"],
  he: ["איזה צליל שונה משני האחרים: 1, 2 או 3?", "הבא", "נגן"],
  my: ["အသံသုံးခုအနက် မတူညီသော အသံမှာ ဘာလဲ: 1, 2, သို့မဟုတ် 3?", "နောက်တစ်ခု", "ဖွင့်ပါ"],
  sat: ["ᱛᱚᱲ ᱟᱢᱟᱢ ᱵᱚᱱᱚᱭ ᱫᱤᱦᱨᱟᱹ ᱨᱮᱠᱮ ᱟᱢᱛᱮ ᱠᱯᱮᱨ ᱢᱟᱦᱟᱜ: 1, 2, ᱟᱨ 3?", "ᱛᱟᱭᱚᱢ", "ᱯᱞᱮ"],
  bn: ["কোন শব্দটি অন্য দুটি থেকে ভিন্ন: 1, 2, বা 3?", "পরবর্তী", "প্লে"],
  ru: ["Какой звук отличается от двух других: 1, 2 или 3?", "Далее", "Воспроизвести"],
  kn: ["ಎರಡು ಧ್ವನಿಗಳಲ್ಲಿರುವದು 1, 2 ಅಥವಾ 3: ಯಾವುದು ವಿಭಿನ್ನವಾಗಿದೆ?", "ಮುಂದೆ", "ಪ್ಲೇ"],
  de: ["Welcher Ton unterscheidet sich von den anderen beiden: 1, 2 oder 3?", "Weiter", "Abspielen"],
  sw: ["Ni sauti gani ni tofauti na nyingine mbili: 1, 2, au 3?", "Ifuatayo", "Cheza"],
  ur: ["کون سی آواز دوسرے دو سے مختلف ہے: 1، 2، یا 3؟", "اگلا", "چلائیں"],
  vi: ["Âm thanh nào khác với hai âm thanh còn lại: 1, 2, hay 3?", "Tiếp theo", "Phát"],
  te: ["మూడు ధ్వనులలో ఏది ఇతర రెండు ధ్వనుల నుండి వేరు: 1, 2, లేదా 3?", "తర్వాత", "ప్లే"],
};
