'use client';

import axios from 'axios';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { MdErrorOutline, MdOutlineOndemandVideo } from 'react-icons/md';

type Props = {
    videoUrl: string;
    title: string;
};

// ---------------------------------------------------------------------------
// URL / video-type detection
// ---------------------------------------------------------------------------

function getYouTubeId(url: string): string | null {
    const patterns = [
        /youtu\.be\/([^?&#]+)/,
        /youtube\.com\/watch\?.*v=([^&#]+)/,
        /youtube\.com\/embed\/([^?&#]+)/,
        /youtube\.com\/shorts\/([^?&#]+)/,
    ];
    for (const re of patterns) {
        const m = url.match(re);
        if (m) return m[1];
    }
    return null;
}

function getVimeoId(url: string): string | null {
    const m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    return m ? m[1] : null;
}

/**
 * A VdoCipher video ID is a plain alphanumeric string (no slashes, no protocol).
 * If the URL is not a recognised YouTube/Vimeo/direct-file URL we treat it as
 * a VdoCipher video ID.
 */
type VideoType = 'youtube' | 'vimeo' | 'direct' | 'vdocipher';

interface VideoMeta {
    type: VideoType;
    /** Pre-built embed URL for YouTube/Vimeo/direct; empty for VdoCipher (built after OTP fetch). */
    embedUrl: string;
    /** Raw video ID for VdoCipher OTP requests. */
    videoId: string;
}

function detectVideo(url: string): VideoMeta {
    if (!url) return { type: 'direct', embedUrl: '', videoId: '' };

    const ytId = getYouTubeId(url);
    if (ytId) {
        return {
            type: 'youtube',
            embedUrl: `https://www.youtube.com/embed/${ytId}?rel=0&modestbranding=1`,
            videoId: ytId,
        };
    }

    const vimeoId = getVimeoId(url);
    if (vimeoId) {
        return {
            type: 'vimeo',
            embedUrl: `https://player.vimeo.com/video/${vimeoId}?title=0&byline=0&portrait=0`,
            videoId: vimeoId,
        };
    }

    if (/\.(mp4|webm|ogg|mov|avi|mkv)(\?.*)?$/i.test(url) || url.startsWith('blob:')) {
        return { type: 'direct', embedUrl: url, videoId: '' };
    }

    // Anything else is treated as a VdoCipher video ID
    return { type: 'vdocipher', embedUrl: '', videoId: url };
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const CoursePlayer: FC<Props> = ({ videoUrl, title }) => {
    const meta = useMemo(() => detectVideo(videoUrl), [videoUrl]);

    type PlayerState = {
        otpData: { otp: string; playbackInfo: string } | null;
        isLoading: boolean;
        hasError: boolean;
    };

    type PlayerAction =
        | { type: 'RESET'; payload: { isLoading: boolean } }
        | { type: 'OTP_SUCCESS'; payload: { otp: string; playbackInfo: string } }
        | { type: 'ERROR' }
        | { type: 'LOADED' };

    const [state, dispatch] = React.useReducer(
        (s: PlayerState, action: PlayerAction): PlayerState => {
            switch (action.type) {
                case 'RESET':
                    return { otpData: null, isLoading: action.payload.isLoading, hasError: false };
                case 'OTP_SUCCESS':
                    return { ...s, otpData: action.payload, isLoading: false };
                case 'ERROR':
                    return { ...s, isLoading: false, hasError: true };
                case 'LOADED':
                    return { ...s, isLoading: false };
                default:
                    return s;
            }
        },
        { otpData: null, isLoading: true, hasError: false },
    );

    const { otpData, isLoading, hasError } = state;

    // Abort controller ref so we can cancel stale OTP requests
    const abortRef = useRef<AbortController | null>(null);

    useEffect(() => {
        if (!videoUrl) {
            dispatch({ type: 'RESET', payload: { isLoading: false } });
            return;
        }

        // Reset state whenever the video changes — single dispatch avoids cascading renders
        dispatch({ type: 'RESET', payload: { isLoading: true } });

        // Only fetch OTP for VdoCipher IDs, not YouTube/Vimeo/direct
        if (meta.type !== 'vdocipher') {
            // For iframe/video types the loading state clears via onLoad/onLoadedData
            return;
        }

        // Bug fix #6: cancel any in-flight request from a previous render
        abortRef.current?.abort();
        const controller = new AbortController();
        abortRef.current = controller;

        // Use NEXT_PUBLIC_SERVER_URI with a trailing slash so the path joins correctly
        const baseUrl = (process.env.NEXT_PUBLIC_SERVER_URI ?? '').replace(/\/?$/, '/');

        axios
            .post(
                `${baseUrl}getVdoCipherOTP`,
                { videoId: meta.videoId },
                {
                    withCredentials: true,
                    signal: controller.signal,
                },
            )
            .then((res) => {
                dispatch({ type: 'OTP_SUCCESS', payload: { otp: res.data.otp, playbackInfo: res.data.playbackInfo } });
            })
            .catch((err) => {
                if (axios.isCancel(err)) return; // aborted — ignore
                console.error('[CoursePlayer] OTP fetch failed:', err);
                dispatch({ type: 'ERROR' });
            });

        return () => {
            controller.abort();
        };
    }, [videoUrl, meta.type, meta.videoId]);

    const handleLoad = () => dispatch({ type: 'LOADED' });
    const handleError = () => dispatch({ type: 'ERROR' });

    // ── Empty state ──────────────────────────────────────────────────────────
    if (!videoUrl) {
        return (
            <div className="w-full aspect-video rounded-xl bg-gray-100 dark:bg-[#1a2a4a] border border-gray-200 dark:border-[#ffffff1c] flex flex-col items-center justify-center gap-2">
                <MdOutlineOndemandVideo size={40} className="text-gray-300 dark:text-gray-600" />
                <p className="text-[13px] font-Poppins text-gray-400">No video URL provided</p>
            </div>
        );
    }

    // ── Error state ──────────────────────────────────────────────────────────
    if (hasError) {
        return (
            <div className="w-full aspect-video rounded-xl bg-gray-100 dark:bg-[#1a2a4a] border border-red-200 dark:border-red-900/40 flex flex-col items-center justify-center gap-2">
                <MdErrorOutline size={40} className="text-red-400" />
                <p className="text-[13px] font-Poppins text-red-400">Failed to load video</p>
                <p className="text-[11px] font-Poppins text-gray-400 max-w-xs text-center break-all px-4">
                    {videoUrl}
                </p>
            </div>
        );
    }

    // ── Player ───────────────────────────────────────────────────────────────
    return (
        <div className="w-full rounded-xl overflow-hidden border border-gray-200 dark:border-[#ffffff1c] bg-black">
            {/* Title bar */}
            {title && (
                <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 dark:bg-[#1a2a4a] border-b border-gray-200 dark:border-[#ffffff1c]">
                    <MdOutlineOndemandVideo size={16} className="text-[#37a39a] shrink-0" />
                    <span className="text-[13px] font-semibold font-Poppins text-black dark:text-white truncate">
                        {title}
                    </span>
                </div>
            )}

            <div className="relative w-full aspect-video bg-black">
                {/* Loading skeleton */}
                {isLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-900 z-10">
                        <div className="flex flex-col items-center gap-3">
                            <div className="w-10 h-10 border-4 border-[#37a39a] border-t-transparent rounded-full animate-spin" />
                            <span className="text-[12px] font-Poppins text-gray-400">Loading video…</span>
                        </div>
                    </div>
                )}

                {/* YouTube */}
                {meta.type === 'youtube' && (
                    <iframe
                        src={meta.embedUrl}
                        title={title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                        allowFullScreen
                        className="absolute inset-0 w-full h-full"
                        onLoad={handleLoad}
                        onError={handleError}
                    />
                )}

                {/* Vimeo */}
                {meta.type === 'vimeo' && (
                    <iframe
                        src={meta.embedUrl}
                        title={title}
                        allow="autoplay; fullscreen; picture-in-picture"
                        allowFullScreen
                        className="absolute inset-0 w-full h-full"
                        onLoad={handleLoad}
                        onError={handleError}
                    />
                )}

                {/* Direct video file */}
                {meta.type === 'direct' && (
                    <video
                        src={meta.embedUrl}
                        controls
                        controlsList="nodownload"
                        className="absolute inset-0 w-full h-full object-contain"
                        onLoadedData={handleLoad}
                        onError={handleError}
                        aria-label={title}
                    >
                        Your browser does not support the video tag.
                    </video>
                )}

                {/* Bug fix #3: VdoCipher — render the OTP iframe once data arrives */}
                {meta.type === 'vdocipher' && otpData && (
                    <iframe
                        src={`https://player.vdocipher.com/v2/?otp=${otpData.otp}&playbackInfo=${otpData.playbackInfo}`}
                        title={title}
                        allow="encrypted-media"
                        allowFullScreen
                        className="absolute inset-0 w-full h-full"
                        onLoad={handleLoad}
                        onError={handleError}
                    />
                )}
            </div>
        </div>
    );
};

export default CoursePlayer;
