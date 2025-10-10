declare module 'react-plotly.js' {
  import { Component } from 'react';
  import * as Plotly from 'plotly.js';

  export interface PlotParams {
    data: Plotly.Data[];
    layout?: Partial<Plotly.Layout>;
    config?: Partial<Plotly.Config>;
    frames?: Plotly.Frame[];
    useResizeHandler?: boolean;
    style?: React.CSSProperties;
    className?: string;
    onInitialized?: (figure: Readonly<PlotParams>, graphDiv: Readonly<HTMLElement>) => void;
    onUpdate?: (figure: Readonly<PlotParams>, graphDiv: Readonly<HTMLElement>) => void;
    onPurge?: (figure: Readonly<PlotParams>, graphDiv: Readonly<HTMLElement>) => void;
    onError?: (err: Readonly<Error>) => void;
    divId?: string;
    revision?: number;
    onHover?: Function;
    onUnhover?: Function;
    onSelected?: Function;
    onDeselect?: Function;
    onSelecting?: Function;
    onClick?: Function;
    onClickAnnotation?: Function;
    onLegendClick?: Function;
    onLegendDoubleClick?: Function;
    onRelayout?: Function;
    onButtonClicked?: Function;
    onBeforeHover?: Function;
    onAfterExport?: Function;
    onAfterPlot?: Function;
    onAnimated?: Function;
    onAnimatingFrame?: Function;
    onAnimationInterrupted?: Function;
    onAutoSize?: Function;
    onBeforeExport?: Function;
    onDoubleClick?: Function;
    onFramework?: Function;
    onRedraw?: Function;
    onRestyle?: Function;
    onSliderChange?: Function;
    onSliderEnd?: Function;
    onSliderStart?: Function;
    onTransitioning?: Function;
    onTransitionInterrupted?: Function;
    onWebGlContextLost?: Function;
  }

  export default class Plot extends Component<PlotParams> {}
}
