/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 *
 * widgetTaskHandler — registered entry point for Android widget lifecycle events.
 * Android calls this when a widget is added, updated, resized, or removed.
 */
import { WidgetTaskHandlerProps, WidgetPreview } from 'react-native-android-widget';
import React from 'react';
import { LuceWidget } from './src/widgets/LuceWidget';
import { MapWidget } from './src/widgets/MapWidget';
import { VenuesWidget } from './src/widgets/VenuesWidget';
import { FriendsWidget } from './src/widgets/FriendsWidget';

const nameToWidget: Record<string, React.FC<any>> = {
  Luce: LuceWidget,
  LuceMap: MapWidget,
  LuceVenues: VenuesWidget,
  LuceFriends: FriendsWidget,
  Uniway: LuceWidget,
  UniwayMap: MapWidget,
  UniwayVenues: VenuesWidget,
  UniwayFriends: FriendsWidget,
};

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  const { widgetAction, widgetInfo, renderWidget } = props;
  const { widgetName } = widgetInfo;

  switch (widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
    case 'WIDGET_RESIZED': {
      const Widget = nameToWidget[widgetName];
      if (Widget) {
        await renderWidget(<Widget />);
      }
      break;
    }

    case 'WIDGET_DELETED':
      // Nothing to clean up (no persistent state yet)
      break;

    default:
      break;
  }
}
