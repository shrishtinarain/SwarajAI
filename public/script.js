const styleSelect = document.getElementById('style-select');
const recordBtn = document.getElementById('record-btn');
const playBtn = document.getElementById('play-btn');
const statusP = document.getElementById('status');
const resultDiv = document.getElementById('result');
const translatedTextP = document.getElementById('translated-text');

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition;

if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-IN';
    recognition.interimResults = false;

    recognition.onresult = (event) => {
        const transcript = event.results[event.results.length - 1][0].transcript;
        statusP.textContent = 'Got it. Translating...';

        // --- NEW: In-browser translation using Google's public endpoint ---
        const sourceLang = 'en';
        const targetLang = 'hi';
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(transcript)}`;

        fetch(url)
            .then(response => response.json())
            .then(data => {
                if (data && data[0] && data[0][0] && data[0][0][0]) {
                    const translatedText = data[0][0][0];
                    console.log("Translation success:", translatedText);
                    statusP.textContent = 'Translation complete!';
                    translatedTextP.textContent = translatedText;
                    resultDiv.classList.remove('hidden');
                } else {
                    throw new Error('Invalid translation response');
                }
            })
            .catch(error => {
                console.error("Translation error:", error);
                statusP.textContent = 'Translation failed. Please try again.';
            });
    };

    recognition.onerror = (event) => { statusP.textContent = 'Error in recognition. Please try again.'; };
    recognition.onend = () => { isRecording = false; recordBtn.classList.remove('recording'); };
} else {
    statusP.textContent = "Browser doesn't support Speech API. Use Chrome or Edge.";
    recordBtn.disabled = true;
}

let isRecording = false;
recordBtn.addEventListener('click', () => {
    if (isRecording) {
        recognition.stop();
    } else if (recognition) {
        resultDiv.classList.add('hidden');
        recognition.start();
        isRecording = true;
        recordBtn.classList.add('recording');
        statusP.textContent = 'Listening...';
    }
});

playBtn.addEventListener('click', () => {
    const textToSpeak = translatedTextP.textContent;
    if (!textToSpeak) return; 
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = 'hi-IN';
    utterance.rate = 0.9;
    const synth = window.speechSynthesis;
    synth.cancel();
    synth.speak(utterance);
});