// Top-level build file where you can add configuration options common to all sub-projects/modules.
plugins {
    // These plugins are available for submodules, but not applied here
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
    alias(libs.plugins.kotlin.compose) apply false
    // ...
}