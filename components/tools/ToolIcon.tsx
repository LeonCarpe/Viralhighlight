'use client';

import {
    Sparkles, Magnet, MessageSquareText, Hash, Video, User, AtSign, Filter, Focus, Smile, Edit3, TrendingUp, Search, BarChart, CalendarDays, LineChart, Ghost,
    Zap, Target, Play, Puzzle, Binary, MousePointer2, PieChart, Clock, Type, Users
} from 'lucide-react';
import { cn } from '@/lib/utils';
import React from 'react';

interface ToolIconProps {
    iconRef: string;
    className?: string;
    size?: 16 | 24 | 48;
}

export function ToolIcon({ iconRef, className, size = 24 }: ToolIconProps) {
    const strokeWidth = size === 48 ? 1.5 : 2;

    const iconMap: Record<string, React.ReactNode> = {
        'Sparkles': <Sparkles size={size} strokeWidth={strokeWidth} />,
        'Magnet': <Magnet size={size} strokeWidth={strokeWidth} />,
        'MessageSquareText': <MessageSquareText size={size} strokeWidth={strokeWidth} />,
        'Hash': <Hash size={size} strokeWidth={strokeWidth} />,
        'Video': <Video size={size} strokeWidth={strokeWidth} />,
        'User': <User size={size} strokeWidth={strokeWidth} />,
        'AtSign': <AtSign size={size} strokeWidth={strokeWidth} />,
        'Smile': <Smile size={size} strokeWidth={strokeWidth} />,
        'Edit3': <Edit3 size={size} strokeWidth={strokeWidth} />,
        'ChartBar': <BarChart size={size} strokeWidth={strokeWidth} />,
        'Search': <Search size={size} strokeWidth={strokeWidth} />,
        'TrendingUp': <TrendingUp size={size} strokeWidth={strokeWidth} />,
        'CalendarDays': <CalendarDays size={size} strokeWidth={strokeWidth} />,
        'Zap': <Zap size={size} strokeWidth={strokeWidth} />,
        'Target': <Target size={size} strokeWidth={strokeWidth} />,
        'Play': <Play size={size} strokeWidth={strokeWidth} />,
        'Puzzle': <Puzzle size={size} strokeWidth={strokeWidth} />,
        'Binary': <Binary size={size} strokeWidth={strokeWidth} />,
        'MousePointer2': <MousePointer2 size={size} strokeWidth={strokeWidth} />,
        'PieChart': <PieChart size={size} strokeWidth={strokeWidth} />,
        'Clock': <Clock size={size} strokeWidth={strokeWidth} />,
        'Type': <Type size={size} strokeWidth={strokeWidth} />,
        'Users': <Users size={size} strokeWidth={strokeWidth} />,

        // Emojis/Legacy mappings
        '🎣': <Magnet size={size} strokeWidth={strokeWidth} />,
        '#': <Hash size={size} strokeWidth={strokeWidth} />,
        '💡': <Sparkles size={size} strokeWidth={strokeWidth} />,
        '🔥': <TrendingUp size={size} strokeWidth={strokeWidth} />,
        '📝': <MessageSquareText size={size} strokeWidth={strokeWidth} />,
        '🔍': <Search size={size} strokeWidth={strokeWidth} />,
        '🎯': <Focus size={size} strokeWidth={strokeWidth} />,
        '🗓️': <CalendarDays size={size} strokeWidth={strokeWidth} />,
        '🎬': <Video size={size} strokeWidth={strokeWidth} />,
        '📊': <BarChart size={size} strokeWidth={strokeWidth} />,
        '✍️': <Edit3 size={size} strokeWidth={strokeWidth} />,
        '@': <AtSign size={size} strokeWidth={strokeWidth} />,
        '👀': <Search size={size} strokeWidth={strokeWidth} />,
        '⚔️': <BarChart size={size} strokeWidth={strokeWidth} />,
        'IdCard': <User size={size} strokeWidth={strokeWidth} />,
    };

    const finalIcon = iconMap[iconRef] || <Sparkles size={size} strokeWidth={strokeWidth} />;

    return (
        <span className={cn("inline-flex items-center justify-center", className)}>
            {finalIcon}
        </span>
    );
}
