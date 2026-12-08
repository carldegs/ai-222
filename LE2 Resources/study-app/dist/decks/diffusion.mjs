import {diffusionLessons} from './diffusion-lessons.mjs';
import {diffusionEquations} from './diffusion-equations.mjs';
import {examples,diffusionExam} from './diffusion-practice.mjs';
import {diffusionLabMarkup,mountDiffusionLabs} from './diffusion-labs.mjs';
import {referenceEquationContext,referenceOverview} from './diffusion-reference.mjs';
import {buildGroupedContent} from './grouped-content.mjs';

const m = String.raw;
const {lessons,topics,quickReference,topicFor,equationContext} = buildGroupedContent(diffusionLessons,diffusionEquations);
const tutor = {topics,labMarkup:diffusionLabMarkup,mountLab:mountDiffusionLabs};

const flashcards = [
  [2,'Which endpoint is noise in the continuous-time course notation?','Time zero. The desired distribution at time one is the data distribution.'],
  [8,'What does a velocity field assign to a state and time?','The instantaneous direction and rate of change of that state.'],
  [10,'What does the flow map return?', 'The location reached by integrating the field from a given initial point to the specified time.'],
  [11,'What is the Euler displacement?',m`$h\,u_t(X_t)$ using the velocity at the start of the step.`],
  [16,'What is one realization of a stochastic process?', 'One trajectory of sampled values indexed by time.'],
  [18,'What are the variance and standard deviation of a scalar Brownian increment of length h?',m`Variance $h$ and standard deviation $\sqrt h$.`],
  [21,'What happens to Euler–Maruyama at zero diffusion coefficient?', 'It becomes the deterministic Euler update.'],
  [26,'What is a probability path?', 'The family of distributions of the state indexed by time.'],
  [27,'What are the mean and covariance for one fixed endpoint?',m`$\alpha_t z$ and $\beta_t^2 I_D$.`],
  [28,'Which weights define the marginal target velocity?', 'Posterior weights for clean endpoints given the current state and time.'],
  [29,'What remains fixed when taking the conditional path derivative?', 'The clean endpoint and the original Gaussian draw.'],
  [30,'Why can CFM and FM be minimized by the same network?', 'Their expected losses differ by conditional target variation independent of the network parameters.'],
  [32,'What is the velocity for the straight conditional path?',m`$z-\epsilon$, the clean endpoint minus its starting noise.`],
  [34,'What is a score?',m`The spatial gradient $\nabla_x\log p_t(x)$ of the log density.`],
  [35,'What does it mean for a distribution to be stationary?', 'If the process starts with that distribution, its one-time distribution stays the same.'],
  [36,'What is the conditional score target in terms of the sampled noise?',m`$-\epsilon/\beta_t$.`],
  [38,'How is the noise prediction obtained from the score prediction?',m`$\epsilon_t^\theta=-\beta_t s_t^\theta$.`],
  [42,'What does ᾱₜ represent in the original DDPM?', 'The product of the per-step signal retention factors up to step t.'],
  [43,'When does the original DDPM sampler omit the new Gaussian draw?', 'On the last step, from t equal to one to the clean endpoint.'],
  [45,'What is fixed in a deterministic DDIM run?', 'After the initial random sample is set, the update schedule and the predictor determine each subsequent state.'],
  [47,'Why is the step size in the reverse-displacement formula positive?', 'It measures the size of the backward step. The direction of the displacement accounts for going toward cleaner data.'],
  [53,'What distinguishes energy-based and diffusion policy outputs?', 'The implicit policy searches for a low-energy action. The diffusion policy refines noisy action samples with a learned field.'],
  [61,'Why can the visual features be reused across denoising iterations?', 'The observation history stays fixed within one planning call.'],
  [63,'What differs between t and k for action diffusion?', 't is the control decision time and k measures the noise level within the planning call.'],
  [67,'What is the execution horizon?', 'The number of planned actions executed before the controller observes and replans.'],
  [69,'What is an action mode?', 'A region of plausible actions, such as a route around one side of an obstacle.'],
  [76,'Which metric divides object overlap by the union area?', 'Intersection over union, or IoU.']
];

const question = (type,slide,prompt,answer,check) => ({id:`diffusion-${type}-${slide}`,type,topic:topicFor(slide),prompt,answer,check});
const questions = [
  ...flashcards.map(([slide,prompt,answer])=>question('flashcard',slide,prompt,answer,
    'Name the quantity and identify which sampling or training convention applies.')),
  ...diffusionLessons.flatMap(({steps})=>steps.filter(step=>step.check).map(({slide,check})=>
    question('theory',slide,...check,'Explain the mechanism and track what stays fixed or changes.'))),
  ...examples.map(({slide,problem,solution,takeaway})=>question('computation',slide,problem,
    solution.map(({text,math})=>math?`${text} $${math}$`:text).join(' '),takeaway))
];

const resource = (title,author,url,time,text,slides,tag='ORIGINAL PAPER') =>
  ({title,author,url,time,text,tag,topics:slides.map(topicFor)});

const resources = [
  resource('An Introduction to Flow Matching and Diffusion Models','Peter Holderrieth and Ezra Erives',
    'https://arxiv.org/abs/2506.02070','20 min',
    'Use §2 to trace the Euler and Euler–Maruyama samplers, §3 for conditional flow matching, and §4 for score matching and the proof of the SDE extension.',[11,21,30,34,36],'LECTURE NOTES'),
  resource('Flow Matching for Generative Modeling','Yaron Lipman et al.',
    'https://arxiv.org/abs/2210.02747','12 min',
    'Read §3 to follow the marginal vector field and conditional objective, then §4 for the Gaussian paths and the conditional optimal-transport example.',[28,32]),
  resource('Denoising Diffusion Probabilistic Models','Jonathan Ho, Ajay Jain, and Pieter Abbeel',
    'https://arxiv.org/abs/2006.11239','12 min',
    'Compare Algorithms 1 and 2. Keep the paper’s x₀ as clean data and its βₜ as a per-step variance.',[42]),
  resource('Denoising Diffusion Implicit Models','Jiaming Song, Chenlin Meng, and Stefano Ermon',
    'https://arxiv.org/abs/2010.02502','12 min',
    'Use §4 and Equation 12 to find the inferred clean sample, the reused noise direction, and the adjustable coefficient of fresh noise.',[46]),
  resource('Step-by-Step Diffusion: An Elementary Tutorial','Preetum Nakkiran et al.',
    'https://arxiv.org/abs/2406.08929','12 min',
    'Read §3 and Pseudocode 3 for the additive-noise DDIM-like sampler. Its f predicts the previous-state conditional mean as used on slide 47.',[46],'TUTORIAL'),
  resource('Diffusion Policy: Visuomotor Policy Learning via Action Diffusion','Cheng Chi et al.',
    'https://arxiv.org/abs/2303.04137','18 min',
    'Use Figure 2 for the observation and action horizons, §V for the task comparisons, and Appendix B.2 for the calculation behind the reported 46.9% benchmark improvement.',[53,63,67,71])
];

export const diffusion = {
  id:'diffusion',collection:'le3',number:'05',title:'Flow Matching and Diffusion Models',href:'diffusion.html',
  slideCount:80,assetPrefix:'assets/diffusion/slide-',pdf:'assets/diffusion/deck.pdf',
  storageKey:'ai222-diffusion-v1',
  lessons,tutor,examples:examples.map(example=>({...example,topic:topicFor(example.slide)})),
  questions,exam:diffusionExam,resources,quickReference,equationContext,referenceOverview,referenceEquationContext,
  notationTitle:'Start here for flow, diffusion, and action indices',
  notationBasics:[
    [m`$X_t,u_t$`,'State along a continuous trajectory and velocity or drift at that time.'],
    [m`$z,\epsilon$`,'Clean data and a standard Gaussian draw for the Gaussian path.'],
    [m`$\alpha_t,\beta_t$`,'In the continuous path, signal coefficient and noise standard deviation. DDPM reuses these letters for discrete variance and retention schedules.'],
    [m`$W_t,\sigma_t$`,'Brownian motion and its diffusion coefficient.'],
    [m`$s_t$`,'Spatial gradient of log density when discussing score matching.'],
    [m`$x_0,x_T$`,'Clean image and terminal noise in original DDPM or DDIM notation.'],
    [m`$A_t^k,O_t$`,'Noisy action chunk and observations, with t indexing control and k denoising.']
  ],
  references:[],minibatchAdvantages:[],challengeConnections:[],trainingScenario:[]
};
