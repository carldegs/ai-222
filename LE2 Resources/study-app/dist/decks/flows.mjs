import {flowLessons} from './flows-lessons.mjs';
import {flowEquations} from './flows-equations.mjs';
import {examples,flowExam} from './flows-practice.mjs';
import {flowLabMarkup,mountFlowLabs} from './flows-labs.mjs';
import {referenceEquationContext,referenceOverview} from './flows-reference.mjs';
import {buildGroupedContent} from './grouped-content.mjs';

const m = String.raw;
const {lessons,topics,quickReference,topicFor,equationContext} = buildGroupedContent(flowLessons,flowEquations);
const tutor = {topics,labMarkup:flowLabMarkup,mountLab:mountFlowLabs};

const flashcards = [
  [2,'What is the base distribution?', 'A simple distribution chosen in advance, such as a standard Gaussian, from which values can be drawn and their density computed.'],
  [3,'Which symbol denotes the normalizing map in this deck?', m`$V=U^{-1}$, sending data Y back to base X.`],
  [5,'What makes a map a bijection on its stated spaces?', 'Distinct inputs map to distinct outputs, and every allowed output is reached.'],
  [10,'What does the CDF give at an observed value?', 'The probability of being at or below that value.'],
  [11,'Which tail of the base gives the CDF under a decreasing map?', 'The upper tail, because applying the decreasing inverse reverses the inequality.'],
  [14,'Which derivative rescales a scalar density?', m`The magnitude $|V'(y)|$, evaluated at the observed data value.`],
  [15,'What does the magnitude of a Jacobian determinant measure?', 'The local volume multiplier in the direction described by that Jacobian.'],
  [16,'What two terms form the data log-density?', 'The base log-density evaluated at the inverse point plus the log absolute determinant of the inverse Jacobian.'],
  [17,'Which expectation appears in flow NLL?', 'An average over observations from the data distribution, estimated over training examples.'],
  [20,'What does s produce in affine coupling?', 'A log-scale for each changed coordinate. Exponentiating it produces the actual positive scales.'],
  [22,'Which operation is undone first when reversing one affine transformation?', 'Subtract the translation, then divide by the scale. The copied block supplies both quantities.'],
  [23,'What makes the inverse coupling Jacobian block triangular?', 'The copied inverse outputs cannot depend on the changed input block, so the upper-right derivative block is zero.'],
  [24,'What input is used to evaluate an inverse layer’s log determinant?', 'The intermediate value that actually enters that inverse layer.'],
  [27,'How do you generate a new observation?', 'Draw fresh base noise and apply the learned generative map.'],
  [28,'Which direction is better for negative log-likelihood in bits per dimension?', 'Lower, when the observations and evaluation protocol are comparable.']
];

const question = (type,slide,prompt,answer,check) => ({id:`flows-${type}-${slide}`,type,topic:topicFor(slide),prompt,answer,check});
const questions = [
  ...flashcards.map(([slide,prompt,answer])=>question('flashcard',slide,prompt,answer,
    'Name the relevant quantity and state which direction or operation it belongs to.')),
  ...flowLessons.flatMap(({steps})=>steps.filter(step=>step.check).map(({slide,check})=>
    question('theory',slide,...check,'Explain the change in point, interval, or density involved.'))),
  ...examples.map(({slide,problem,solution,takeaway})=>question('computation',slide,problem,
    solution.map(({text,math})=>math?`${text} $${math}$`:text).join(' '),takeaway))
];

const resource = (title,author,url,time,text,slides,tag='ORIGINAL PAPER') =>
  ({title,author,url,time,text,tag,topics:slides.map(topicFor)});

const resources = [
  resource('Normalizing Flows for Probabilistic Modeling and Inference','Papamakarios et al.',
    'https://jmlr.org/papers/v22/19-1028.html','15 min',
    'Read §2.1 for the two directions and the change-of-variables formula. Compare §3.4.1 with the lecture’s affine coupling construction.',[3,15,21],'REVIEW'),
  resource('Density Estimation Using Real NVP','Laurent Dinh, Jascha Sohl-Dickstein, and Samy Bengio',
    'https://arxiv.org/abs/1605.08803','14 min',
    'Follow §3.2–3.5 and Figures 2–4 for affine coupling, inversion, and alternating masks. Compare directions by identifying which layer inputs the determinant uses.',[22,24]),
  resource('Normalizing Flows: An Introduction and Review of Current Methods','Ivan Kobyzev, Simon J. D. Prince, and Marcus A. Brubaker',
    'https://arxiv.org/abs/1908.09257','10 min',
    'Use Table 5 to find the original comparison on slide 28. Read one dataset column at a time and note which methods have missing entries.',[28],'REVIEW'),
  resource('Flow++','Ho et al.',
    'https://proceedings.mlr.press/v97/ho19a.html','10 min',
    'Read §3.1.1 to see how noise in a pixel bin creates a continuous training observation and how evaluation relates to the corresponding discrete image probability.',[26])
];

export const flows = {
  id:'flows',collection:'le3',number:'04',title:'Normalizing Flows',href:'flows.html',
  slideCount:30,assetPrefix:'assets/flows/slide-',pdf:'assets/flows/deck.pdf',
  storageKey:'ai222-flows-v1',
  lessons,tutor,examples:examples.map(example=>({...example,topic:topicFor(example.slide)})),
  questions,exam:flowExam,resources,quickReference,equationContext,referenceOverview,referenceEquationContext,
  notationTitle:'Start here for flow directions and density notation',
  notationBasics:[
    [m`$X,Y$`,'The base random variable and the modeled data random variable.'],
    [m`$U,V$`,'The generative map and its inverse, respectively.'],
    [m`$p_X,p_Y$`,'The densities on the base and data sides.'],
    [m`$J_V(\mathbf y)$`,'The matrix of partial derivatives of the inverse at an observed data point.'],
    [m`$d,D$`,'Number of copied coordinates and number of total coordinates in a coupling layer.'],
    [m`$s,t$`,'The log-scale and translation predictions for the transformed coordinates.']
  ],
  references:[],minibatchAdvantages:[],challengeConnections:[],trainingScenario:[]
};
