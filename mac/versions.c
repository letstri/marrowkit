/* What clang calls for @available. On a Mac it comes out of Apple's own library of the compiler; this one is ours. */
#include <stdint.h>
#include <stdlib.h>
#include <sys/sysctl.h>
int32_t __isPlatformVersionAtLeast(uint32_t platform, uint32_t major, uint32_t minor, uint32_t patch) {
  static _Atomic uint64_t known;
  uint64_t now = known;
  (void)platform;
  if (!now) {
    char said[32] = "";
    size_t size = sizeof said - 1;
    uint64_t part[3] = {0, 0, 0};
    if (sysctlbyname("kern.osproductversion", said, &size, NULL, 0)) return 0;
    char *at = said;
    for (int i = 0; i < 3; i++) { part[i] = strtoul(at, &at, 10); if (*at != '.') break; at++; }
    known = now = part[0] << 32 | part[1] << 16 | part[2];
  }
  return now >= ((uint64_t)major << 32 | (uint64_t)minor << 16 | patch);
}
