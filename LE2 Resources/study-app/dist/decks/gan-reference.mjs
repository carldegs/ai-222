import {ganEquations} from './gan-equations.mjs';

export const referenceOverview = {
  title:'GAN operations at a glance',
  intro:'Start with the input and ask what receives a training signal. During a discriminator update the fake example is a negative. During a generator update its target is real, and the gradient passes through the frozen discriminator.',
  rows:[
    {name:'Super-resolution',slide:4,when:'Generate plausible detail from a low-resolution image.',step:'Score realism as well as fidelity to the observation.',mechanism:'Sharper texture can differ from the original high-resolution detail.'},
    {name:'Image translation',slide:8,when:'Transform an image into another domain.',step:'Use aligned examples when available or a constraint such as cycle consistency.',mechanism:'The round trip should approximately recover the input.'},
    {name:'Maximum likelihood and forward KL',slide:14,when:'Fit a model with an evaluable likelihood.',step:'Sum observed log-likelihoods.',mechanism:'The expected data log in forward KL is independent of model parameters.'},
    {name:'Discriminator step',slide:22,when:'Teach D to separate real and generated examples.',step:'Use targets 1 for real and 0 for fake, and update D.',mechanism:'Treat the generated images as fixed here.'},
    {name:'Generator step',slide:23,when:'Teach G to fool the current discriminator.',step:'Score fakes as target 1 and pass the gradient through D.',mechanism:'D supplies an input derivative while its parameters stay fixed.'},
    {name:'DCGAN',slide:24,when:'Apply the game to image models using convolution.',step:'Expand a latent vector into a spatial grid in G and reduce image features in D.',mechanism:'The lecture’s D outputs one sigmoid score.'},
    {name:'Mode collapse',slide:25,when:'Realistic samples appear repetitive.',step:'Compare digit frequencies, then compare stroke shapes within each digit.',mechanism:'A generator can cover every class while repeating a single prototype in each.'},
    {name:'Conditional GAN',slide:27,when:'Generate an output that follows a supplied class or other condition.',step:'Pair each image with its condition in both updates.',mechanism:'The requested class is a separate input from the binary authenticity target.'}
  ]
};

export const referenceEquationContext = Object.fromEntries(Object.values(ganEquations).map(
  ({formula:[title],context:{purpose}})=>[title,purpose]
));
