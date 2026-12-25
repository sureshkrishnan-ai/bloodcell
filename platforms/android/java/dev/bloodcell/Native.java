package dev.bloodcell;

/** The Blood app (libcell.so): one call per step, UTF-8 bytes in and out (see blood/app.blood `step`). */
final class Native {
    static { System.loadLibrary("cell"); }
    private Native() {}
    /** input: "STATE\nEVENT"; returns "STATE\nOPS" (or null when the Blood side failed). */
    static native byte[] step(byte[] input);
}
