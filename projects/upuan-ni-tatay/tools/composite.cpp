// Linear interpolation of straight-alpha sRGB canvas pixels (BGRA) over the stage.
extern "C" void composite(unsigned char *rgb, const unsigned char *rgba, int pixels) {
    for (int i = 0; i < pixels; ++i, rgb += 3, rgba += 4) {
        int a = rgba[3];
        if (a == 0) continue;
        if (a == 255) {
            for (int c = 0; c < 3; ++c) rgb[c] = rgba[c];
        } else {
            for (int c = 0; c < 3; ++c)
                rgb[c] = (rgba[c] * a + rgb[c] * (255-a) + 127) / 255;
        }
    }
}
