import {
  siAndroid, siC, siCplusplus, siCss, siDocker, siFirebase, siGit, siGithub, siGo, siHtml5,
  siJavascript, siKotlin, siLinux, siMongodb, siMysql, siNodedotjs, siPython, siReact,
  siRust, siTensorflow, siTypescript, siFlutter
} from 'simple-icons';

// Java's logo is not in simple-icons, so it gets a hand-drawn coffee-cup badge in Java orange/blue.
const JAVA = {
  title: 'Java',
  render: () => (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7">
      <path d="M9 2.5c-1.2 1.3 1.2 2.2 0 3.6M12.5 2.5c-1.2 1.3 1.2 2.2 0 3.6" stroke="#E76F00" />
      <path d="M4.5 9h12v4.5a5.5 5.5 0 0 1-5.5 5.5h-1a5.5 5.5 0 0 1-5.5-5.5V9Z" stroke="#5382A1" />
      <path d="M16.5 10.5h1.2a2.3 2.3 0 0 1 0 4.6h-1.6M3.5 21.5h15" stroke="#5382A1" />
    </g>
  )
};

const fromSimpleIcon = (icon) => ({
  title: icon.title,
  render: () => <path d={icon.path} fill={`#${icon.hex}`} />
});

/** Logos that roll across the screen during the launch animation. */
export const TECH_STACK = [
  JAVA,
  ...[
    siPython, siCplusplus, siJavascript, siReact, siC, siNodedotjs, siTypescript, siHtml5, siCss,
    siGit, siGithub, siDocker, siLinux, siMongodb, siMysql, siKotlin, siGo, siRust, siTensorflow,
    siFlutter, siFirebase, siAndroid
  ].map(fromSimpleIcon)
];
