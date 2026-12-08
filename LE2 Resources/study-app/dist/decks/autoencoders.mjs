import {autoencoderLessons} from './autoencoders-lessons.mjs';
import {autoencoderEquations} from './autoencoders-equations.mjs';
import {autoencoderExam, examples} from './autoencoders-practice.mjs';
import {autoencoderLabMarkup, mountAutoencoderLabs} from './autoencoders-labs.mjs';
import {referenceOverview, referenceEquationContext} from './autoencoders-reference.mjs';
import {buildGroupedContent} from './grouped-content.mjs';

const m = String.raw;
const {lessons, topics, quickReference, topicFor, equationContext} =
  buildGroupedContent(autoencoderLessons, autoencoderEquations);
const tutor = {topics, labMarkup:autoencoderLabMarkup, mountLab:mountAutoencoderLabs};

const flashcards = [
  [3, 'What are the two maps in an ordinary autoencoder?', m`The encoder computes $\mathbf{h}=f(\mathbf{x})$. The decoder computes $\mathbf{r}=g(\mathbf{h})$.`],
  [5, 'What stays the same size in the reconstruction example?', 'The input and the reconstruction have the same number of pixels. The hidden code can be much smaller.'],
  [7, 'What is a hidden code?', 'An internal representation of the input that is passed from encoder to decoder.'],
  [13, 'Which half of the network turns a selected grid location into a digit image?', 'The decoder. Its input is the chosen latent coordinate vector.'],
  [16, 'What is a dot in the encoder scatter plot?', 'The encoded position of one input image. Color can be assigned using a known label afterwards.'],
  [18, 'When is an autoencoder undercomplete?', 'When its code has fewer coordinates than its input.'],
  [19, 'What does the denominator of per-example MSE count?', 'The number of coordinates scored in that example.'],
  [20, 'What geometric set can a one-coordinate linear decoder produce?', 'A line through the origin, or a point if it ignores the coordinate. An affine decoder can shift that line.'],
  [21, 'Which direction does the encoder conditional go?', m`$p_{\mathrm{enc}}(\mathbf{h}\mid\mathbf{x})$ describes the code given the observed input.`],
  [22, 'At what value is the decoder distribution evaluated for reconstruction loss?', 'At the observed target, with the code held fixed for that loss term.'],
  [25, 'Which image goes into each side of the denoising loss?', m`The encoder sees the corrupted $\tilde{\mathbf{x}}$. The loss compares its reconstruction against the clean target $\mathbf{x}$.`],
  [27, 'What does the corruption conditional describe?', m`$C(\tilde{\mathbf{x}}\mid\mathbf{x})$ describes the corrupted view produced from a given clean example.`],
  [28, 'In each group of three MNIST rows, which row is the corrupted input?', 'The middle row. The group starts with the original and ends with the denoised output.'],
  [30, 'How does colorization get a training target without manual labels?', 'The original color photo supplies the target and its grayscale copy supplies the encoder input.'],
  [31, 'How do you compare a CIFAR-10 prediction to its original?', 'Find the same tile position in the ground-truth, grayscale, and prediction panels.']
];

function question(type, slide, prompt, answer, check) {
  return {id:`ae-${type}-${slide}`, type, topic:topicFor(slide), prompt, answer, check};
}
const questions = [
  ...flashcards.map(([slide,prompt,answer])=>question('flashcard',slide,prompt,answer,
    'Name the quantity or model component and explain its role.')),
  ...autoencoderLessons.flatMap(({steps})=>steps.filter(({check})=>check).map(({slide,check})=>
    question('theory',slide,...check,'Identify the mechanism and relate it to the example.'))),
  ...examples.map(({slide,problem,solution,takeaway})=>question('computation',slide,problem,
    solution.map(({text,math})=>math?`${text} $${math}$`:text).join(' '),takeaway))
];

const resources = [
  {
    title:'Deep Learning, Chapter 14 · Autoencoders',
    author:'Ian Goodfellow, Yoshua Bengio, and Aaron Courville',
    url:'https://www.deeplearningbook.org/contents/autoencoders.html',
    time:'15 min', tag:'TEXTBOOK',
    text:'Read Figure 14.1 and §14.1 to trace the reconstruction and see why a linear squared-error autoencoder is related to PCA.',
    topics:[3,17,20].map(topicFor)
  },
  {
    title:'Stacked Denoising Autoencoders',
    author:'Pascal Vincent, Hugo Larochelle, Isabelle Lajoie, Yoshua Bengio, and Pierre-Antoine Manzagol',
    url:'https://www.jmlr.org/papers/v11/vincent10a.html',
    time:'10 min', tag:'ORIGINAL PAPER',
    text:'Open the paper at §3.1 and Figure 1. Its code y and reconstruction z correspond to the lecture’s h and r. Trace where the clean and corrupted inputs enter.',
    topics:[25].map(topicFor)
  },
  {
    title:'Colorful Image Colorization',
    author:'Richard Zhang, Phillip Isola, and Alexei A. Efros',
    url:'https://arxiv.org/abs/1603.08511',
    time:'10 min', tag:'ORIGINAL PAPER',
    text:'Read §2.1 for the lightness and color channels and §3.1 for the comparison with a squared-loss baseline when several colors are plausible.',
    topics:[30].map(topicFor)
  }
];

export const autoencoders = {
  id:'autoencoders', collection:'le3', number:'01', title:'AutoEncoders', href:'autoencoders.html',
  slideCount:32, assetPrefix:'assets/autoencoders/slide-', pdf:'assets/autoencoders/deck.pdf',
  storageKey:'ai222-autoencoders-v1',
  lessons, tutor, examples:examples.map(example=>({...example,topic:topicFor(example.slide)})),
  questions, resources, quickReference, exam:autoencoderExam, equationContext, referenceOverview, referenceEquationContext,
  notationTitle:'New to the notation? Start with inputs, codes, and targets',
  notationBasics:[
    [m`$\mathbf{x}$`,'The original training example.'],
    [m`$f,\mathbf{h}$`,'The encoder and its hidden code. The grid also calls the code z.'],
    [m`$g,\mathbf{r}$`,'The decoder and its reconstruction.'],
    [m`$\tilde{\mathbf{x}}$`,'A corrupted input in the denoising and colorization lessons. The early block diagram also uses this mark for a reconstruction.'],
    [m`$p(a\mid b)$`,'The probability or density for a with b held fixed.']
  ],
  references:[], minibatchAdvantages:[], challengeConnections:[], trainingScenario:[]
};
