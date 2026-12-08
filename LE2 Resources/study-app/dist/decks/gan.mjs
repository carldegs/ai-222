import {ganLessons} from './gan-lessons.mjs';
import {ganEquations} from './gan-equations.mjs';
import {examples, ganExam} from './gan-practice.mjs';
import {ganLabMarkup, mountGanLabs} from './gan-labs.mjs';
import {referenceEquationContext, referenceOverview} from './gan-reference.mjs';
import {buildGroupedContent} from './grouped-content.mjs';

const m = String.raw;
const {lessons,topics,quickReference,topicFor,equationContext} = buildGroupedContent(ganLessons,ganEquations);
const tutor = {topics, labMarkup:ganLabMarkup, mountLab:mountGanLabs};

const flashcards = [
  [2,'What does an unconditional GAN start with when generating?', 'A noise vector drawn from a simple distribution. The generator transforms it into a sample.'],
  [4,'Why can an adversarial super-resolution result differ from its original?', 'The low-resolution image omits details. Several different, plausible high-resolution textures can agree with it.'],
  [6,'What makes translation data paired?', 'Each input comes with its aligned target, such as images of the same location in two representations.'],
  [8,'What is cycle consistency?', 'Translate a sample to the other domain and then back, and require the result to be close to the original.'],
  [9,'What grows in the progressive-growing GAN example?', 'The generator and discriminator gain higher-resolution layers during training.'],
  [12,'Why take the log of the IID likelihood?', 'An increasing logarithm preserves the maximizer and turns a product into a sum.'],
  [14,'Which direction of KL corresponds to the population likelihood objective?', m`$D_{\mathrm{KL}}(p_{\mathrm{data}}\Vert p_{\mathrm{model}})$. The data term is independent of model parameters.`],
  [15,'What does the discriminator predict?', 'A real-versus-generated score, read as the probability that an example is real.'],
  [18,'Which score is inside the non-saturating generator’s negative log?', m`$D(G(\mathbf z))$, the real score for a fake image.`],
  [19,'What is the ideal discriminator score where equal positive real and generated densities meet?', 'One half under equal real and fake weighting.'],
  [22,'What is the fake target when updating D?', 'Zero, because the target identifies generated origin on the discriminator pass.'],
  [23,'How can freezing D still let G learn?', 'D supplies a gradient with respect to its input. That signal goes through the generated image into G while D’s parameters stay fixed.'],
  [24,'What does the generator reshape give in the lecture’s DCGAN?', m`A $7\times7$ feature map with 128 channels, before the stride-two expansions.`],
  [25,'What is mode collapse?', 'Many distinct noise inputs produce a narrow set of output types and miss other modes in the data.'],
  [27,'Where does the class condition enter a conditional GAN?', 'It enters G alongside noise and D alongside the relevant image.'],
  [30,'How many entries are in the CGAN generator input before the first dense layer?', '110, because it concatenates 100 noise values and ten one-hot label entries.']
];

const question = (type,slide,prompt,answer,check) => ({id:`gan-${type}-${slide}`,type,topic:topicFor(slide),prompt,answer,check});
const questions = [
  ...flashcards.map(([slide,prompt,answer])=>question('flashcard',slide,prompt,answer,
    'Identify the term or quantity and describe its role.')),
  ...ganLessons.flatMap(({steps})=>steps.filter(step=>step.check).map(({slide,check})=>
    question('theory',slide,...check,'Link the mechanism to the example in the question.'))),
  ...examples.map(({slide,problem,solution,takeaway})=>question('computation',slide,problem,
    solution.map(({text,math})=>math?`${text} $${math}$`:text).join(' '),takeaway))
];

const resource = (title,author,url,time,text,slides,tag='ORIGINAL PAPER') =>
  ({title,author,url,time,text,tag,topics:slides.map(topicFor)});

const resources = [
  resource('NIPS 2016 Tutorial: Generative Adversarial Networks','Ian Goodfellow',
    'https://arxiv.org/abs/1701.00160','18 min',
    'Use §2.1 for the likelihood and KL connection. Compare §3.2.2 and §3.2.3 for the two generator objectives, then follow the gradient-path explanation in §3.1.',[14,18,23],'TUTORIAL'),
  resource('Generative Adversarial Networks','Goodfellow et al.',
    'https://arxiv.org/abs/1406.2661','12 min',
    'Read §3 for the original game and Algorithm 1 for alternating training. In §4.1, Proposition 1 derives the ideal discriminator score with G held fixed.',[18,20]),
  resource('Photo-Realistic Single Image Super-Resolution Using a Generative Adversarial Network','Ledig et al.',
    'https://arxiv.org/abs/1609.04802','8 min',
    'Compare Figure 2 with slide 4. Follow the visual details alongside the reported fidelity scores.',[4]),
  resource('Image-to-Image Translation with Conditional Adversarial Networks','Isola et al.',
    'https://arxiv.org/abs/1611.07004','10 min',
    'Read Figure 2 and §3.1 to see a paired translation input reach both the generator and the discriminator.',[6]),
  resource('Unpaired Image-to-Image Translation using Cycle-Consistent Adversarial Networks','Zhu et al.',
    'https://arxiv.org/abs/1703.10593','10 min',
    'Read the cycle-consistency loss in §3.2 and trace the forward and backward mappings on an unpaired example.',[8]),
  resource('Unsupervised Representation Learning with Deep Convolutional Generative Adversarial Networks','Radford, Metz, and Chintala',
    'https://arxiv.org/abs/1511.06434','9 min',
    'Compare the generator in Figure 1 with slide 24. Both expand low-resolution feature maps. The paper’s LSUN example uses a larger output size than the lecture’s MNIST network.',[24]),
  resource('Conditional Generative Adversarial Nets','Mehdi Mirza and Simon Osindero',
    'https://arxiv.org/abs/1411.1784','9 min',
    'Use Figure 1 to track the condition into both networks, then inspect the class-conditioned digit examples in §4.',[26])
];

export const gan = {
  id:'gan', collection:'le3', number:'03', title:'Generative Adversarial Networks',
  sourceTitle:'GAN: Generative Adversarial Network', href:'gan.html',
  slideCount:33, assetPrefix:'assets/gan/slide-', pdf:'assets/gan/deck.pdf', storageKey:'ai222-gan-v1',
  lessons, tutor, examples:examples.map(example=>({...example,topic:topicFor(example.slide)})),
  questions, exam:ganExam, resources, quickReference, equationContext, referenceOverview, referenceEquationContext,
  notationTitle:'Start here for GAN scores, targets, and conditions',
  notationBasics:[
    [m`$\mathbf x,\mathbf z$`,'Observed data and input noise, respectively.'],
    [m`$G(\mathbf z),\mathbf x'$`,'Two ways the lecture refers to a generated image.'],
    [m`$D(\cdot)$`,'Discriminator probability of real.'],
    [m`$\theta^{(D)},\theta^{(G)}$`,'Weights of the discriminator and generator.'],
    [m`$t,s$`,'The binary target of the current loss and the predicted real score.'],
    [m`$\mathbf y,\mathbf y'$`,'Class or other condition for the real and fake branches.']
  ],
  references:[], minibatchAdvantages:[], challengeConnections:[], trainingScenario:[]
};
