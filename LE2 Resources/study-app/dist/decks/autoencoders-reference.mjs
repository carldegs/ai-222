import {autoencoderEquations} from './autoencoders-equations.mjs';

export const referenceOverview = {
  title:'Autoencoder tasks at a glance',
  intro:'Follow the input to the code and the code to the output. When a task has a training loss, identify the target the output is compared with.',
  rows:[
    {name:'Reconstruction', slide:3, when:'Learn a representation from examples that provide their own targets.', step:'Encode the example and decode its code.', mechanism:'The input and target are the same original example.'},
    {name:'Generation from a code', slide:13, when:'Explore outputs of the decoder directly.', step:'Choose a latent location and decode it.', mechanism:'Useful outputs depend on where the chosen codes lie.'},
    {name:'Features and compression', slide:17, when:'Retain a small description of existing inputs.', step:'Use the encoder output for plotting, transmission, or a downstream task.', mechanism:'Count values and account for their bit precision before comparing payloads.'},
    {name:'MSE and PCA', slide:20, when:'Measure reconstruction error or compare linear representations.', step:'Fit both maps under squared error and inspect the retained subspace.', mechanism:'With centered data and linear maps, a globally optimal squared-error reconstruction can match the PCA subspace.'},
    {name:'Stochastic reconstruction', slide:21, when:'Model uncertainty over codes or output values.', step:'Get a code, then evaluate the decoder distribution at the observed target.', mechanism:'A higher target probability gives a lower negative log-likelihood.'},
    {name:'Denoising', slide:25, when:'Learn to restore examples damaged by a known corruption process.', step:'Feed a corrupted input and score the output against the clean original.', mechanism:'The clean target reaches the loss through a separate path.'},
    {name:'Colorization', slide:30, when:'Infer missing colors from brightness and structure.', step:'Feed grayscale and supervise with the original colors.', mechanism:'Several colors can explain the same brightness. Squared loss can favor an average.'}
  ]
};

export const referenceEquationContext = Object.fromEntries(Object.values(autoencoderEquations).map(
  ({formula:[title], context:{purpose}})=>[title,purpose]
));
