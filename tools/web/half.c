/* Half-precision conversions the wasm build needs (normally from LLVM's compiler-rt builtins, which LLVM's
   apt packages do not ship for wasm32). IEEE 754 binary16 <-> binary32, round to nearest even. */
#include <stdint.h>

static uint32_t bits_f(float f) { union { float f; uint32_t u; } v; v.f = f; return v.u; }
static float f_bits(uint32_t u) { union { float f; uint32_t u; } v; v.u = u; return v.f; }

__attribute__((weak)) uint16_t __truncsfhf2(float f) {
    uint32_t x = bits_f(f);
    uint32_t sign = (x >> 16) & 0x8000u;
    uint32_t mant = x & 0x7fffffu;
    int32_t exp = (int32_t)((x >> 23) & 0xffu);
    if (exp == 0xff) return (uint16_t)(sign | 0x7c00u | (mant ? 0x200u : 0));      /* inf / nan */
    exp = exp - 127 + 15;
    if (exp >= 0x1f) return (uint16_t)(sign | 0x7c00u);                             /* overflow: inf */
    if (exp <= 0) {                                                                 /* subnormal or zero */
        if (exp < -10) return (uint16_t)sign;
        mant |= 0x800000u;
        uint32_t shift = (uint32_t)(14 - exp);
        uint32_t half = mant >> shift;
        uint32_t rest = mant & ((1u << shift) - 1u), mid = 1u << (shift - 1u);
        if (rest > mid || (rest == mid && (half & 1u))) half++;
        return (uint16_t)(sign | half);
    }
    uint32_t half = sign | ((uint32_t)exp << 10) | (mant >> 13);
    uint32_t rest = mant & 0x1fffu;
    if (rest > 0x1000u || (rest == 0x1000u && (half & 1u))) half++;
    return (uint16_t)half;
}

__attribute__((weak)) float __extendhfsf2(uint16_t h) {
    uint32_t sign = ((uint32_t)h & 0x8000u) << 16, exp = ((uint32_t)h >> 10) & 0x1fu, mant = (uint32_t)h & 0x3ffu;
    if (exp == 0x1f) return f_bits(sign | 0x7f800000u | (mant << 13));
    if (exp == 0) {
        if (mant == 0) return f_bits(sign);
        exp = 1;
        while (!(mant & 0x400u)) { mant <<= 1; exp--; }
        mant &= 0x3ffu;
    }
    return f_bits(sign | ((exp + 112u) << 23) | (mant << 13));
}
