#version 430 core

precision highp float;

uniform vec2 resolution;

uniform sampler1D audioL;
uniform sampler1D audioR;

uniform float time;
uniform int audioLSize;
uniform int audioRSize;

layout(r32ui, binding = 0) uniform uimage2D atomicImageTexture0;
layout(r32ui, binding = 1) uniform uimage2D atomicImageTexture1;
layout(r32ui, binding = 2) uniform uimage2D atomicImageTexture2;
layout(r32ui, binding = 3) uniform uimage2D atomicImageTexture3;
layout(r32ui, binding = 4) uniform uimage2D atomicImageTexture4;

out vec4 FragColor;

// Classic Perlin noise, periodic variant, from https://github.com/stegu/webgl-noise
// Copyright (C) 2011-2016 by Stefan Gustavson
//
// Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
// documentation files (the "Software"), to deal in the Software without restriction, including without limitation the
// rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit
// persons to whom the Software is furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all copies or substantial portions of the
// Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
// WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
// COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
// OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

vec4 mod289(vec4 x)
{
    return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 permute(vec4 x)
{
    return mod289(((x * 34.0) + 1.0) * x);
}

vec4 taylorInvSqrt(vec4 r)
{
    return 1.79284291400159 - 0.85373472095314 * r;
}

vec4 fade(vec4 t)
{
    return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

float pnoise(vec4 P, vec4 rep)
{
    vec4 Pi0 = mod(floor(P), rep);
    vec4 Pi1 = mod(Pi0 + 1.0, rep);
    Pi0 = mod289(Pi0);
    Pi1 = mod289(Pi1);
    vec4 Pf0 = fract(P);
    vec4 Pf1 = Pf0 - 1.0;
    vec4 ix = vec4(Pi0.x, Pi1.x, Pi0.x, Pi1.x);
    vec4 iy = vec4(Pi0.yy, Pi1.yy);
    vec4 iz0 = vec4(Pi0.zzzz);
    vec4 iz1 = vec4(Pi1.zzzz);
    vec4 iw0 = vec4(Pi0.wwww);
    vec4 iw1 = vec4(Pi1.wwww);

    vec4 ixy = permute(permute(ix) + iy);
    vec4 ixy0 = permute(ixy + iz0);
    vec4 ixy1 = permute(ixy + iz1);
    vec4 ixy00 = permute(ixy0 + iw0);
    vec4 ixy01 = permute(ixy0 + iw1);
    vec4 ixy10 = permute(ixy1 + iw0);
    vec4 ixy11 = permute(ixy1 + iw1);

    vec4 gx00 = ixy00 / 7.0;
    vec4 gy00 = floor(gx00) / 7.0;
    vec4 gz00 = floor(gy00) / 6.0;
    gx00 = fract(gx00) - 0.5;
    gy00 = fract(gy00) - 0.5;
    gz00 = fract(gz00) - 0.5;
    vec4 gw00 = vec4(0.75) - abs(gx00) - abs(gy00) - abs(gz00);
    vec4 sw00 = step(gw00, vec4(0.0));
    gx00 -= sw00 * (step(0.0, gx00) - 0.5);
    gy00 -= sw00 * (step(0.0, gy00) - 0.5);

    vec4 gx01 = ixy01 / 7.0;
    vec4 gy01 = floor(gx01) / 7.0;
    vec4 gz01 = floor(gy01) / 6.0;
    gx01 = fract(gx01) - 0.5;
    gy01 = fract(gy01) - 0.5;
    gz01 = fract(gz01) - 0.5;
    vec4 gw01 = vec4(0.75) - abs(gx01) - abs(gy01) - abs(gz01);
    vec4 sw01 = step(gw01, vec4(0.0));
    gx01 -= sw01 * (step(0.0, gx01) - 0.5);
    gy01 -= sw01 * (step(0.0, gy01) - 0.5);

    vec4 gx10 = ixy10 / 7.0;
    vec4 gy10 = floor(gx10) / 7.0;
    vec4 gz10 = floor(gy10) / 6.0;
    gx10 = fract(gx10) - 0.5;
    gy10 = fract(gy10) - 0.5;
    gz10 = fract(gz10) - 0.5;
    vec4 gw10 = vec4(0.75) - abs(gx10) - abs(gy10) - abs(gz10);
    vec4 sw10 = step(gw10, vec4(0.0));
    gx10 -= sw10 * (step(0.0, gx10) - 0.5);
    gy10 -= sw10 * (step(0.0, gy10) - 0.5);

    vec4 gx11 = ixy11 / 7.0;
    vec4 gy11 = floor(gx11) / 7.0;
    vec4 gz11 = floor(gy11) / 6.0;
    gx11 = fract(gx11) - 0.5;
    gy11 = fract(gy11) - 0.5;
    gz11 = fract(gz11) - 0.5;
    vec4 gw11 = vec4(0.75) - abs(gx11) - abs(gy11) - abs(gz11);
    vec4 sw11 = step(gw11, vec4(0.0));
    gx11 -= sw11 * (step(0.0, gx11) - 0.5);
    gy11 -= sw11 * (step(0.0, gy11) - 0.5);

    vec4 g0000 = vec4(gx00.x, gy00.x, gz00.x, gw00.x);
    vec4 g1000 = vec4(gx00.y, gy00.y, gz00.y, gw00.y);
    vec4 g0100 = vec4(gx00.z, gy00.z, gz00.z, gw00.z);
    vec4 g1100 = vec4(gx00.w, gy00.w, gz00.w, gw00.w);
    vec4 g0010 = vec4(gx10.x, gy10.x, gz10.x, gw10.x);
    vec4 g1010 = vec4(gx10.y, gy10.y, gz10.y, gw10.y);
    vec4 g0110 = vec4(gx10.z, gy10.z, gz10.z, gw10.z);
    vec4 g1110 = vec4(gx10.w, gy10.w, gz10.w, gw10.w);
    vec4 g0001 = vec4(gx01.x, gy01.x, gz01.x, gw01.x);
    vec4 g1001 = vec4(gx01.y, gy01.y, gz01.y, gw01.y);
    vec4 g0101 = vec4(gx01.z, gy01.z, gz01.z, gw01.z);
    vec4 g1101 = vec4(gx01.w, gy01.w, gz01.w, gw01.w);
    vec4 g0011 = vec4(gx11.x, gy11.x, gz11.x, gw11.x);
    vec4 g1011 = vec4(gx11.y, gy11.y, gz11.y, gw11.y);
    vec4 g0111 = vec4(gx11.z, gy11.z, gz11.z, gw11.z);
    vec4 g1111 = vec4(gx11.w, gy11.w, gz11.w, gw11.w);

    vec4 norm00 = taylorInvSqrt(vec4(dot(g0000, g0000), dot(g0100, g0100), dot(g1000, g1000), dot(g1100, g1100)));
    g0000 *= norm00.x;
    g0100 *= norm00.y;
    g1000 *= norm00.z;
    g1100 *= norm00.w;

    vec4 norm01 = taylorInvSqrt(vec4(dot(g0001, g0001), dot(g0101, g0101), dot(g1001, g1001), dot(g1101, g1101)));
    g0001 *= norm01.x;
    g0101 *= norm01.y;
    g1001 *= norm01.z;
    g1101 *= norm01.w;

    vec4 norm10 = taylorInvSqrt(vec4(dot(g0010, g0010), dot(g0110, g0110), dot(g1010, g1010), dot(g1110, g1110)));
    g0010 *= norm10.x;
    g0110 *= norm10.y;
    g1010 *= norm10.z;
    g1110 *= norm10.w;

    vec4 norm11 = taylorInvSqrt(vec4(dot(g0011, g0011), dot(g0111, g0111), dot(g1011, g1011), dot(g1111, g1111)));
    g0011 *= norm11.x;
    g0111 *= norm11.y;
    g1011 *= norm11.z;
    g1111 *= norm11.w;

    float n0000 = dot(g0000, Pf0);
    float n1000 = dot(g1000, vec4(Pf1.x, Pf0.yzw));
    float n0100 = dot(g0100, vec4(Pf0.x, Pf1.y, Pf0.zw));
    float n1100 = dot(g1100, vec4(Pf1.xy, Pf0.zw));
    float n0010 = dot(g0010, vec4(Pf0.xy, Pf1.z, Pf0.w));
    float n1010 = dot(g1010, vec4(Pf1.x, Pf0.y, Pf1.z, Pf0.w));
    float n0110 = dot(g0110, vec4(Pf0.x, Pf1.yz, Pf0.w));
    float n1110 = dot(g1110, vec4(Pf1.xyz, Pf0.w));
    float n0001 = dot(g0001, vec4(Pf0.xyz, Pf1.w));
    float n1001 = dot(g1001, vec4(Pf1.x, Pf0.yz, Pf1.w));
    float n0101 = dot(g0101, vec4(Pf0.x, Pf1.y, Pf0.z, Pf1.w));
    float n1101 = dot(g1101, vec4(Pf1.xy, Pf0.z, Pf1.w));
    float n0011 = dot(g0011, vec4(Pf0.xy, Pf1.zw));
    float n1011 = dot(g1011, vec4(Pf1.x, Pf0.y, Pf1.zw));
    float n0111 = dot(g0111, vec4(Pf0.x, Pf1.yzw));
    float n1111 = dot(g1111, Pf1);

    vec4 fade_xyzw = fade(Pf0);
    vec4 n_0w = mix(vec4(n0000, n1000, n0100, n1100), vec4(n0001, n1001, n0101, n1101), fade_xyzw.w);
    vec4 n_1w = mix(vec4(n0010, n1010, n0110, n1110), vec4(n0011, n1011, n0111, n1111), fade_xyzw.w);
    vec4 n_zw = mix(n_0w, n_1w, fade_xyzw.z);
    vec2 n_yzw = mix(n_zw.xy, n_zw.zw, fade_xyzw.y);
    float n_xyzw = mix(n_yzw.x, n_yzw.y, fade_xyzw.x);
    return 2.2 * n_xyzw;
}

#include ":$CONFIGFILE"

void defaultAudioValues()
{
    audio.value = 0;
    audio.bass = 0;
    audio.mixing = 0.5;
    audio.multiplier = 7;
    audio.bassMultiplier = 5;

    audio.exponentiationFactor = 1.02;

    audio.samplePoints[0] = 0.1;
    audio.samplePoints[1] = 0.2;
    audio.samplePoints[2] = 0.3;
    audio.samplePoints[3] = 0.4;
    audio.samplePoints[4] = 0.5;
    audio.samplePoints[5] = 0.6;
    audio.samplePoints[6] = 0.7;
    audio.samplePoints[7] = 0.8;
    audio.samplePoints[8] = 0.9;

    audio.samplePointsDifferences[0] = 0.05;
    audio.samplePointsDifferences[1] = 0.05;
    audio.samplePointsDifferences[2] = 0.05;
    audio.samplePointsDifferences[3] = 0.05;
    audio.samplePointsDifferences[4] = 0.05;
    audio.samplePointsDifferences[5] = 0.05;
    audio.samplePointsDifferences[6] = 0.05;
    audio.samplePointsDifferences[7] = 0.05;
    audio.samplePointsDifferences[8] = 0.05;

    audio.intermediateAudios[0] = 0;
    audio.intermediateAudios[1] = 0;
    audio.intermediateAudios[2] = 0;
    audio.intermediateAudios[3] = 0;
    audio.intermediateAudios[4] = 0;
    audio.intermediateAudios[5] = 0;
    audio.intermediateAudios[6] = 0;
    audio.intermediateAudios[7] = 0;
}

void defaultBaseFormValues()
{
    baseForm.type = 0;
    baseForm.scale = vec3(2.0);
    baseForm.numParticles = vec3(resolution.xy, 1);
    baseForm.zSize = 100;
    baseForm.rotations = IDENTITY_MATRIX;
    baseForm.rotationCenter = vec3(resolution.xy / 2, 0);
}

void defaultParticleValues()
{
    particle.color = vec4(0, 0, 1, 1);
    particle.size = 3;
    particle.feather = 0.5;
    particle.position = vec3(gl_FragCoord.xy, 0);
    particle.opacityMultiplier = 1;
    particle.colorIntensityAddStrength = 0.1;
    particle.antiAlias = 4.5;
}

void defaultFractalFieldValues()
{
    fractalField.octaveMultiplier = 0.5;
    fractalField.octaveScale = 1.5;
    fractalField.complexity = 3;
    fractalField.fScale = 10;
    fractalField.gamma = 1;
    fractalField.minVal = -1;
    fractalField.maxVal = 1;

    fractalField.noiseType = 0;

    fractalField.noise = vec3(0);

    fractalField.affectOpacity = 0;
    fractalField.affectSize = 0;

    fractalField.loop = 0;
    fractalField.loopFrames = 200;

    fractalField.dimensions = vec4(1000);

    fractalField.displacementType = 0;

    fractalField.offset = 0;
    fractalField.noiseMultiplier = 1;
    fractalField.constantNoiseMultiplier = 0;

    fractalField.displacements = vec3(100);
    fractalField.flows = vec4(0, 0, 0, 2.);
}

void defaultSphereValues()
{
    sphere.radius = 0;
    sphere.feather = 0;
    sphere.scale = vec3(1);
    sphere.strength = 1;
    sphere.center = vec3(resolution.xy / 2, 0);
}

void setAudio()
{

    float audioRadius = (max(texture(audioR, audio.samplePoints[0]).x,
                             texture(audioR, audio.samplePoints[0] + audio.samplePointsDifferences[0]).x) +
                         max(texture(audioL, audio.samplePoints[0]).x,
                             texture(audioL, audio.samplePoints[0] + audio.samplePointsDifferences[0]).x)) /
                        2;
    float audioFractal1 = (max(texture(audioR, audio.samplePoints[1]).x,
                               texture(audioR, audio.samplePoints[1] + audio.samplePointsDifferences[1]).x) +
                           max(texture(audioL, audio.samplePoints[1]).x,
                               texture(audioL, audio.samplePoints[1] + audio.samplePointsDifferences[1]).x)) /
                          2;
    float audioFractal2 = (max(texture(audioR, audio.samplePoints[2]).x,
                               texture(audioR, audio.samplePoints[2] + audio.samplePointsDifferences[2]).x) +
                           max(texture(audioL, audio.samplePoints[2]).x,
                               texture(audioL, audio.samplePoints[2] + audio.samplePointsDifferences[2]).x)) /
                          2;
    float audioFractal3 = (max(texture(audioR, audio.samplePoints[3]).x,
                               texture(audioR, audio.samplePoints[3] + audio.samplePointsDifferences[3]).x) +
                           max(texture(audioL, audio.samplePoints[3]).x,
                               texture(audioL, audio.samplePoints[3] + audio.samplePointsDifferences[3]).x)) /
                          2;
    float audioFractal4 = (max(texture(audioR, audio.samplePoints[4]).x,
                               texture(audioR, audio.samplePoints[4] + audio.samplePointsDifferences[4]).x) +
                           max(texture(audioL, audio.samplePoints[4]).x,
                               texture(audioL, audio.samplePoints[4] + audio.samplePointsDifferences[4]).x)) /
                          2;
    float audioFractal5 = (max(texture(audioR, audio.samplePoints[5]).x,
                               texture(audioR, audio.samplePoints[5] + audio.samplePointsDifferences[5]).x) +
                           max(texture(audioL, audio.samplePoints[5]).x,
                               texture(audioL, audio.samplePoints[5] + audio.samplePointsDifferences[5]).x)) /
                          2;
    float audioFractal6 = (max(texture(audioR, audio.samplePoints[6]).x,
                               texture(audioR, audio.samplePoints[6] + audio.samplePointsDifferences[6]).x) +
                           max(texture(audioL, audio.samplePoints[6]).x,
                               texture(audioL, audio.samplePoints[6] + audio.samplePointsDifferences[6]).x)) /
                          2;
    float audioFractal7 = (max(texture(audioR, audio.samplePoints[7]).x,
                               texture(audioR, audio.samplePoints[7] + audio.samplePointsDifferences[7]).x) +
                           max(texture(audioL, audio.samplePoints[7]).x,
                               texture(audioL, audio.samplePoints[7] + audio.samplePointsDifferences[7]).x)) /
                          2;
    float audioFractal8 = (max(texture(audioR, audio.samplePoints[8]).x,
                               texture(audioR, audio.samplePoints[8] + audio.samplePointsDifferences[8]).x) +
                           max(texture(audioL, audio.samplePoints[8]).x,
                               texture(audioL, audio.samplePoints[8] + audio.samplePointsDifferences[8]).x)) /
                          2;

    float audios[8] = {audioFractal1, audioFractal2, audioFractal3, audioFractal4,
                       audioFractal5, audioFractal6, audioFractal7, audioFractal8};

    float temp;
    temp = max(audios[0], audios[2]);
    audios[0] = min(audios[0], audios[2]);
    audios[2] = temp;

    temp = max(audios[1], audios[3]);
    audios[1] = min(audios[1], audios[3]);
    audios[3] = temp;

    temp = max(audios[4], audios[6]);
    audios[4] = min(audios[4], audios[6]);
    audios[6] = temp;

    temp = max(audios[5], audios[7]);
    audios[5] = min(audios[5], audios[7]);
    audios[7] = temp;

    temp = max(audios[0], audios[4]);
    audios[0] = min(audios[0], audios[4]);
    audios[4] = temp;

    temp = max(audios[1], audios[5]);
    audios[1] = min(audios[1], audios[5]);
    audios[5] = temp;

    temp = max(audios[2], audios[6]);
    audios[2] = min(audios[2], audios[6]);
    audios[6] = temp;

    temp = max(audios[3], audios[7]);
    audios[3] = min(audios[3], audios[7]);
    audios[7] = temp;

    temp = max(audios[0], audios[1]);
    audios[0] = min(audios[0], audios[1]);
    audios[1] = temp;

    temp = max(audios[2], audios[3]);
    audios[2] = min(audios[2], audios[3]);
    audios[3] = temp;

    temp = max(audios[4], audios[5]);
    audios[4] = min(audios[4], audios[5]);
    audios[5] = temp;

    temp = max(audios[6], audios[7]);
    audios[6] = min(audios[6], audios[7]);
    audios[7] = temp;

    temp = max(audios[2], audios[4]);
    audios[2] = min(audios[2], audios[4]);
    audios[4] = temp;

    temp = max(audios[3], audios[5]);
    audios[3] = min(audios[3], audios[5]);
    audios[5] = temp;

    temp = max(audios[1], audios[4]);
    audios[1] = min(audios[1], audios[4]);
    audios[4] = temp;

    temp = max(audios[3], audios[6]);
    audios[3] = min(audios[3], audios[6]);
    audios[6] = temp;

    temp = max(audios[1], audios[2]);
    audios[1] = min(audios[1], audios[2]);
    audios[2] = temp;

    temp = max(audios[3], audios[4]);
    audios[3] = min(audios[3], audios[4]);
    audios[4] = temp;

    temp = max(audios[5], audios[6]);
    audios[5] = min(audios[5], audios[6]);
    audios[6] = temp;

    audio.value = audio.multiplier *
                  mix(mix(audios[7] * audios[6] - audios[1] * audios[0], audios[7] * audios[6], audios[5]),
                      mix(audios[6] * mix(audios[7] - audios[0], audios[6] - audios[3], audios[7] * audios[6]) -
                              pow(audios[1] * audios[0], audio.exponentiationFactor),
                          audios[7] * audios[6], audios[5] * audios[4]),
                      audio.mixing);

    audio.bass = audio.bassMultiplier * abs(audioRadius);

    audio.intermediateAudios[0] = audioFractal1;
    audio.intermediateAudios[1] = audioFractal2;
    audio.intermediateAudios[2] = audioFractal3;
    audio.intermediateAudios[3] = audioFractal4;
    audio.intermediateAudios[4] = audioFractal5;
    audio.intermediateAudios[5] = audioFractal6;
    audio.intermediateAudios[6] = audioFractal7;
    audio.intermediateAudios[7] = audioFractal8;
}

float octaveNoise(vec4 p, vec4 flow, vec4 rep)
{

    float total = 0.0;
    float frequency = 1.0;
    float amplitude = 1.0;
    float value = 0.0;

    for (int i = 0; i < fractalField.complexity; i += 1)
    {

        vec4 fractalFieldInput = p;
        modifyNoiseCoordinates(fractalFieldInput);

        fractalFieldInput += (flow + vec4(0, 0, 0, 0)) * time;

        fractalFieldInput *= frequency;

        value += (pnoise(vec4((fractalFieldInput)), rep)) * amplitude;
        total += amplitude;

        amplitude *= fractalField.octaveMultiplier;
        frequency *= fractalField.octaveScale;
    }
    return value / total;
}

float fbm3(vec4 p, vec4 flow)
{
    vec4 flowXLoopFrames = flow * fractalField.loopFrames;

    vec4 rep = fractalField.loop * ivec4(fractalField.fScale * flowXLoopFrames / fractalField.dimensions);

    flowXLoopFrames = mix(vec4(1), flowXLoopFrames, 1. - step(abs(flowXLoopFrames), vec4(0)));

    vec4 newFScale = mix(fractalField.dimensions * rep / (flowXLoopFrames), vec4(fractalField.fScale),
                         vec4(1) - abs(fractalField.loop * sign(flow)));

    p = newFScale * p / fractalField.dimensions;
    flow *= newFScale / fractalField.dimensions;

    vec3 originalSphereCenter = sphere.center;
    sphere.center *= newFScale.xyz / fractalField.dimensions.xyz;

    float oN = (fractalField.constantNoiseMultiplier + audio.value) * (octaveNoise(p, flow, rep));

    oN = mix(sign(oN), 1., fractalField.noiseType) * pow(abs(oN), fractalField.gamma);

    sphere.center = originalSphereCenter;

    oN = fractalField.offset + fractalField.noiseMultiplier * oN;

    oN = clamp(oN, fractalField.minVal, fractalField.maxVal);

    return oN;
}

vec3 sphereCoords(vec3 particleCoords, float zLayer, float zLayerDistance)
{

    vec3 newPos;

    float modifier = resolution.y / baseForm.numParticles.y;

    float u = (TWOPI * (((particleCoords.x) / (resolution.x))));
    float v = PI * ((particleCoords.y + modifier) / (resolution.y + 2 * modifier));

    newPos.x = -resolution.x * sin(u) * sin(v);
    newPos.z = baseForm.zSize * cos(u) * sin(v);
    newPos.y = -resolution.y * cos(v);

    newPos.xy += resolution.xy / 2.;

    newPos -= zLayer * (vec3(resolution.xy / 2., baseForm.zSize / 2.) / baseForm.numParticles.z) *
              normalize(newPos - vec3(resolution.xy / 2, 0));

    return newPos;
}

vec3 transformedCoords(vec3 particleCoords)
{

    particleCoords = (baseForm.rotations) * (particleCoords - baseForm.rotationCenter);

    return (particleCoords + vec3(resolution.xy / 2, 0));
}

void processZLayer(int zLayer, float zLayerDistance)
{

    vec3 particleCoords = particle.position;

    particleCoords = mix(particleCoords, sphereCoords(particleCoords, zLayer, zLayerDistance), baseForm.type);

    vec4 old = vec4(particleCoords, 0);
    vec3 displacementValues = vec3(0);

    vec4 flows = fractalField.flows;

    float xFBM3 = fbm3(old.xyzw, flows);
    float yFBM3 = fbm3(old.yzxw, flows.yzxw);
    float zFBM3 = fbm3(old.zxyw, flows.zxyw);

    fractalField.noise = vec3(xFBM3, yFBM3, zFBM3);

    setPropsWithNoise();

    displacementValues.xyz += mix(vec3(fractalField.displacements * fractalField.noise),
                                  (fractalField.displacements.x) * fractalField.noise.x *
                                      normalize(particleCoords.xyz - vec3(resolution.xy / 2, 0)),
                                  fractalField.displacementType);

    particleCoords.xyz += displacementValues;

    float radius = sphere.radius, blurSize = particle.antiAlias / resolution.y;
    radius += audio.bass;

    vec3 sphereCenterCoords = sphere.center;
    vec3 vectorFromSphereCenter = (particleCoords - sphereCenterCoords);

    vec3 normalizedVector = normalize(vectorFromSphereCenter);
    vec3 newPos = (sphereCenterCoords + radius * normalizedVector);

    float diff = length(newPos - particleCoords);
    diff *= (clamp((smoothstep(0.0, sphere.feather * (radius), diff)) + blurSize, blurSize, 1.0 + blurSize));

    particleCoords +=
        step(length(vectorFromSphereCenter), radius) * sphere.strength * diff * normalizedVector * sphere.scale;

    particle.position = particleCoords;
    modifySphericalDisplacement();

    particle.size = int(max(0., particle.size + fractalField.affectSize * (fractalField.noise.x + fractalField.noise.y +
                                                                           fractalField.noise.z)));
    particle.opacityMultiplier =
        max(particle.opacityMultiplier +
                fractalField.affectOpacity * (fractalField.noise.x + fractalField.noise.y + fractalField.noise.z),
            0.);

    for (int i = -particle.size; i <= particle.size; i++)
        for (int j = -particle.size; j <= particle.size; j++)
        {
            float distanceFromParticleCenter = length(vec2(i, j));
            distanceFromParticleCenter = mix(step(distanceFromParticleCenter, float(particle.size)),
                                             (1. - smoothstep(particle.size - particle.feather * particle.size,
                                                              (particle.size), distanceFromParticleCenter)),
                                             sign(particle.feather));
            distanceFromParticleCenter *= 100000. * particle.opacityMultiplier;

            vec3 finalCoords = vec3(transformedCoords(particleCoords.xyz) + vec3(i, j, 0)) / baseForm.scale;
            finalCoords += vec3(resolution.xy / 2., 0) * (1. - 1. / (baseForm.scale));

            uint depth = imageAtomicAdd(atomicImageTexture0, ivec2(finalCoords.xy), uint((distanceFromParticleCenter)));

            if ((colorTracking) == 1.)
            {
                uint colorValue =
                    imageAtomicAdd(atomicImageTexture1, ivec2(finalCoords.xy),
                                   uint(clamp(particle.color.x * distanceFromParticleCenter, 0., 100000.)));
                colorValue = imageAtomicAdd(atomicImageTexture2, ivec2(finalCoords.xy),
                                            uint(clamp(particle.color.y * distanceFromParticleCenter, 0., 100000.)));
                colorValue = imageAtomicAdd(atomicImageTexture3, ivec2(finalCoords.xy),
                                            uint(clamp(particle.color.z * distanceFromParticleCenter, 0., 100000.)));
                colorValue = imageAtomicAdd(atomicImageTexture4, ivec2(finalCoords.xy),
                                            uint(clamp(particle.color.w * distanceFromParticleCenter, 0., 100000.)));
            }
        }
}

void main()
{
    defaultAudioValues();
    defaultBaseFormValues();
    defaultParticleValues();
    defaultFractalFieldValues();
    defaultSphereValues();

    init();
    setAudio();

    ivec3 spaces = ivec3(round((vec3(resolution.xy, baseForm.zSize)) / (vec3(baseForm.numParticles - vec3(1, 1, 1)))));

    spaces -= ivec3(1, 1, 1);
    // spaces = max(spaces, ivec3(1));

    particle.position.z -= (baseForm.numParticles.z - 1) * (spaces.z) / 2.;

    particle.position.xy += step(baseForm.numParticles.xy, vec2(1)) * vec2(resolution.xy / 2.);

    int currentZIndex = 0;
    for (float i = 0; i < baseForm.zSize; i += spaces.z)
    {

        if ((length(ivec3(mod(vec3(gl_FragCoord.xy, 0), spaces))) > 0))
            discard;

        setProps();

        processZLayer(currentZIndex, (baseForm.numParticles.z - 1) * (spaces.z) / 2.);
        currentZIndex += 1;

        baseForm.rotations = IDENTITY_MATRIX;
        sphere.center = vec3(resolution.xy / 2., 0);
        particle.position.xy = gl_FragCoord.xy;
        particle.position.z = i + spaces.z - (baseForm.numParticles.z - 1) * (spaces.z) / 2.;

        particle.position.xy += step(baseForm.numParticles.xy, vec2(1)) * vec2(resolution.xy / 2.);
    }
}
