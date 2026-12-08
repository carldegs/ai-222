import {vaeLessons} from './vae-lessons.mjs';
import {vaeEquations} from './vae-equations.mjs';
import {examples, vaeExam} from './vae-practice.mjs';
import {mountVaeLabs, vaeLabMarkup} from './vae-labs.mjs';
import {referenceEquationContext, referenceOverview} from './vae-reference.mjs';
import {buildGroupedContent} from './grouped-content.mjs';

const m = String.raw;
const {lessons,topics,quickReference,topicFor,equationContext} = buildGroupedContent(vaeLessons,vaeEquations);
const tutor = {topics, labMarkup:vaeLabMarkup, mountLab:mountVaeLabs};

const flashcards = [
  [3,'What does “latent” mean in a VAE?','It is an unobserved variable that helps the model describe how data are generated.'],
  [7,'What is evidence for one observation?',m`The marginal likelihood or density $P_\theta(\mathbf{x})$ obtained by integrating the joint over the latent code.`],
  [9,'What normalizes the posterior in Bayes’ rule?','The evidence, which adds up the joint weights for that observation across possible codes.'],
  [10,'What quantities do θ and ϕ parameterize?',m`$\theta$ parameterizes the generative decoder, and $\phi$ parameterizes the variational encoder.`],
  [11,'How does standard deviation enter the Gaussian covariance?',m`Each entry on the diagonal is the variance $\sigma_j^2$.`],
  [13,'Which distribution supplies the average in the posterior KL?',m`The encoder $Q_\phi(\mathbf z\mid\mathbf x)$, the first argument of the KL.`],
  [14,'When does the ELBO equal log evidence?','When the encoder matches the model posterior so the posterior gap is zero.'],
  [16,'Which likelihood leads to binary cross-entropy?','Factorized Bernoulli for binary pixels.'],
  [17,'What Gaussian parameters give zero KL to a standard normal?', 'Zero mean and unit variance in every coordinate.'],
  [18,'How is the ELBO related to the standard VAE loss?','With matching reconstruction likelihood and reductions, the standard VAE loss is the negative ELBO.'],
  [21,'Where is the randomness in the reparameterized draw?',m`In the noise $\boldsymbol\epsilon$, which is independent of the encoder parameters.`],
  [22,'What is the derivative of one sampled coordinate with respect to its standard deviation?',m`The frozen noise value $\epsilon_j$ for that same coordinate.`],
  [23,'Which distribution provides the code for unconditional generation?', 'The prior. The decoder turns the resulting code into a distribution over outputs.'],
  [26,'What is the distinction between a latent cloud and a decoded grid?', 'A cloud locates real encoded examples. A grid displays decoder outputs at chosen coordinates.'],
  [30,'What additional input reaches the decoder in a CVAE?', 'The condition, such as the requested class, accompanies the sampled latent code.'],
  [35,'What is a latent traversal?', 'Vary a chosen latent direction while holding the other coordinates fixed, and compare the resulting outputs.'],
  [36,'Which term does β weight?', 'The encoder-to-prior KL in the minimization objective.']
];

const question = (type,slide,prompt,answer,check) => ({id:`vae-${type}-${slide}`,type,topic:topicFor(slide),prompt,answer,check});
const questions = [
  ...flashcards.map(([slide,prompt,answer])=>question('flashcard',slide,prompt,answer,
    'Name the quantity and explain its role in the model.')),
  ...vaeLessons.flatMap(({steps})=>steps.filter(step=>step.check).map(({slide,check})=>
    question('theory',slide,...check,'Explain the mechanism and connect it to the example.'))),
  ...examples.map(({slide,problem,solution,takeaway})=>question('computation',slide,problem,
    solution.map(({text,math})=>math?`${text} $${math}$`:text).join(' '),takeaway))
];

const resource = (title,author,url,time,text,slides,tag='ORIGINAL PAPER') =>
  ({title,author,url,time,text,tag,topics:slides.map(topicFor)});

const resources = [
  resource('Auto-Encoding Variational Bayes','Diederik P. Kingma and Max Welling',
    'https://arxiv.org/abs/1312.6114','18 min',
    'Read §2.2 for the bounds and §2.3 for the sampling estimator. The paper writes q for the encoder distribution denoted Q in the lecture.',[13,17,21]),
  resource('Tutorial on Variational Autoencoders','Carl Doersch',
    'https://arxiv.org/abs/1606.05908','15 min',
    'Read §2 for the latent-variable objective and follow the discussion of the Gaussian encoder as a second pass through the lecture’s derivation.',[9,14],'TUTORIAL'),
  resource('Learning Structured Output Representation using Deep Conditional Generative Models','Kihyuk Sohn, Honglak Lee, and Xinchen Yan',
    'https://papers.nips.cc/paper_files/paper/2015/hash/8d55a249e6baa5c06772297520da2051-Abstract.html','12 min',
    'Use §2.1 and Figure 1 to trace the condition through the CVAE. The paper uses x for the condition and y for the target, corresponding to c and x here.',[30]),
  resource('Very Deep VAEs Generalize Autoregressive Models and Can Outperform Them on Images','Rewon Child',
    'https://arxiv.org/abs/2011.10650','8 min',
    'Compare Figure 1 with slide 4. Follow how the model builds global structure before synthesizing finer details.',[4]),
  resource('Challenging Common Assumptions in the Unsupervised Learning of Disentangled Representations','Francesco Locatello et al.',
    'https://proceedings.mlr.press/v97/locatello19a.html','12 min',
    'Read §3 for the assumptions needed to infer factors of variation and connect them to what a latent traversal can show.',[35])
];

export const vae = {
  id:'vae', collection:'le3', number:'02', title:'Variational Autoencoder', sourceTitle:'VAE: Variational Autoencoder',
  href:'vae.html', slideCount:43, assetPrefix:'assets/vae/slide-', pdf:'assets/vae/deck.pdf',
  storageKey:'ai222-vae-v1',
  lessons, tutor, examples:examples.map(example=>({...example,topic:topicFor(example.slide)})),
  questions, exam:vaeExam, resources, quickReference, equationContext, referenceOverview, referenceEquationContext,
  notationTitle:'Start here for VAE probability notation',
  notationBasics:[
    [m`$\mathbf x,\mathbf z$`,'The observed image and its latent code.'],
    [m`$P(\mathbf z)$`,'Latent prior used for generation.'],
    [m`$P_\theta(\mathbf x\mid\mathbf z)$`,'Decoder likelihood at the observed image given a code.'],
    [m`$P_\theta(\mathbf z\mid\mathbf x)$`,'The model’s exact posterior.'],
    [m`$Q_\phi(\mathbf z\mid\mathbf x)$`,'The encoder’s approximate posterior.'],
    [m`$\mu_j,\sigma_j,\sigma_j^2$`,'Encoder mean, standard deviation, and variance for coordinate j.'],
    [m`$c,\beta$`,'Known condition and weight on the prior KL.']
  ],
  references:[], minibatchAdvantages:[], challengeConnections:[], trainingScenario:[]
};
