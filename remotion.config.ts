import { Config } from "@remotion/cli/config";

// Vertical social videos render fine as JPEG frames; overwrite on each render.
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
