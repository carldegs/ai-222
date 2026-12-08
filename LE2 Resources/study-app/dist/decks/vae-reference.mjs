import {vaeEquations} from './vae-equations.mjs';

export const referenceOverview = {
  title:'VAE operations at a glance',
  intro:'Start by identifying which quantities you already know. An observed image can go through the encoder for inference. A prior draw can go straight to the decoder for generation.',
  rows:[
    {name:'Prior and likelihood',slide:9,when:'Build the probability model for an observed example.',step:'Multiply the latent prior and conditional decoder likelihood.',mechanism:'Sum or integrate through the latent space for the evidence.'},
    {name:'Variational encoder',slide:11,when:'Infer codes for an existing observation.',step:'Predict a mean and standard deviation per coordinate.',mechanism:'The diagonal covariance uses squared standard deviations.'},
    {name:'ELBO',slide:14,when:'Train without directly evaluating the evidence.',step:'Use expected decoder log-likelihood and prior KL.',mechanism:'The exact posterior KL is the gap to log evidence.'},
    {name:'Loss',slide:18,when:'Express the ELBO as a minimization objective.',step:'Use decoder negative log-likelihood plus positive prior KL.',mechanism:'Taking a per-pixel average changes the tradeoff unless both per-image costs receive the same divisor.'},
    {name:'Reparameterization',slide:22,when:'Backpropagate reconstruction error to the encoder.',step:'Draw parameter-independent noise, then scale and shift it.',mechanism:'Hold the noise fixed for the derivative of a particular draw.'},
    {name:'Prior sampling',slide:23,when:'Generate an image from scratch.',step:'Draw a code and pass it to the decoder.',mechanism:'An observed example is needed for reconstruction through the encoder.'},
    {name:'Conditional VAE',slide:30,when:'Generate with specified information such as a class.',step:'Feed the condition to the decoder together with a latent draw.',mechanism:'The loss still combines reconstruction and KL, with conditioned distributions.'},
    {name:'β-VAE',slide:36,when:'Change the price the model pays for encoding information.',step:'Multiply the prior KL by β.',mechanism:'Check reconstruction and latent traversals before judging whether the resulting code is useful.'}
  ]
};

// Each algebraic transition already has a shared equation card. The reference
// renders the same sequence and puts the symbol disclosures behind a click.
export const referenceEquationContext = Object.fromEntries(Object.values(vaeEquations).map(
  ({formula:[title],context:{purpose}}) => [title,purpose]
));
