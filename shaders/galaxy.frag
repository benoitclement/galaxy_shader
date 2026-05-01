#include <flutter/runtime_effect.glsl>

uniform vec2 uSize;
uniform float uTime;

out vec4 fragColor;

#define ITERATIONS 12
#define FORMUPARAM 0.53
#define VOLSTEPS 10
#define STEPSIZE 0.1
#define ZOOM 0.800
#define TILE 0.850
#define SPEED 0.010
#define BRIGHTNESS 0.0015
#define DARKMATTER 0.300
#define DISTFADING 0.730
#define SATURATION 0.850

void main() {
    // Coordinate setup
    vec2 uv = FlutterFragCoord().xy / uSize.xy - 0.5;
    uv.y *= uSize.y / uSize.x;

    vec3 dir = vec3(uv * ZOOM, 1.0);
    float time = uTime * SPEED + 0.25;

    // Rotation angles
    float a1 = 0.5 + uTime * 0.005;
    float a2 = 0.8 + uTime * 0.005;
    mat2 rot1 = mat2(cos(a1), sin(a1), -sin(a1), cos(a1));
    mat2 rot2 = mat2(cos(a2), sin(a2), -sin(a2), cos(a2));

    // Apply rotations to direction
    dir.xz *= rot1;
    dir.xy *= rot2;

    // Camera/Origin position
    vec3 from = vec3(1.0, 0.5, 0.5);
    from += vec3(time * 2.0, time, -2.0);
    from.xz *= rot1;
    from.xy *= rot2;

    // Volumetric rendering variables
    float s = 0.1, fade = 1.0;
    vec3 v = vec3(0.0);

    for (int r = 0; r < VOLSTEPS; r++) {
        vec3 p = from + s * dir * 0.5;
        p = abs(vec3(TILE) - mod(p, vec3(TILE * 2.0)));
        
        float pa, a = pa = 0.0;
        for (int i = 0; i < ITERATIONS; i++) {
            p = abs(p) / dot(p, p) - FORMUPARAM;
            a += abs(length(p) - pa);
            pa = length(p);
        }

        float dm = max(0.0, DARKMATTER - a * a * 0.001);
        a *= a * a; // Increase contrast

        if (r > 6) fade *= 1.0 - dm;
        
        v += fade;
        v += vec3(s, s * s, s * s * s * s) * a * BRIGHTNESS * fade;

        fade *= DISTFADING;
        s += STEPSIZE;
    }

    float len = length(v);
    v = mix(vec3(length(v)), v, SATURATION);
    fragColor = vec4(v * 0.01, 1.0);
}
