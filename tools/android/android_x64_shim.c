/* Bloodcell x86_64 APKs (the Android emulator): Blood's linux-x64 objects, linked against Android's libc.
 * These are the glibc-only names those objects use; bionic has the same functions under other names. */
#include <errno.h>
#include <string.h>

int *__errno_location(void) { return __errno(); }
int bcmp(const void *a, const void *b, size_t n) { return memcmp(a, b, n); }
