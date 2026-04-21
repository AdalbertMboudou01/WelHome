package com.welhome.auth.dto;

public record UpdatePreferencesRequest(
        Boolean notifyEmail,
        Boolean notifyUpdates,
        Boolean notifyWeeklyTips
) {}
