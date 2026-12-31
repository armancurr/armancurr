/** The mark in the top left corner: the seal alone, cut close. The light parts are holes, so the page shows through. */
export function Logo() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="64 124 850 876" aria-hidden="true">
      <mask id="seal" maskUnits="userSpaceOnUse" x="-500" y="-500" width="2000" height="2000">
      <g transform="translate(14 34) translate(500 500) scale(1.08) rotate(8) translate(-500 -500)">
      <g fill="#fff">
      <path d="M96 1120C176 930 214 770 200 610C192 520 180 480 186 420C200 240 330 118 510 118C680 118 800 218 826 370C836 430 840 470 854 520C874 592 852 664 792 704C772 718 768 742 776 782C800 890 850 1000 930 1120Z"/>
      </g>
      <g fill="#000">
      <path d="M262 436C262 296 352 200 462 200C532 200 566 238 592 272C602 285 616 285 625 271C648 232 692 216 724 248C770 294 784 350 786 410C788 460 802 490 812 530C828 594 800 652 742 668C696 680 660 672 634 650C600 690 540 706 478 692C400 676 344 640 310 576C278 520 262 486 262 436Z"/>
      </g>
      <g fill="#fff">
      <ellipse cx="436" cy="420" rx="72" ry="76"/>
      <ellipse cx="716" cy="402" rx="46" ry="62"/>
      <path d="M566 500C566 474 602 468 640 468C678 468 708 474 708 498C708 530 668 566 642 566C612 566 566 532 566 500Z"/>
      <path d="M630.0 556.7Q632.0 580.7 637 616Q648.0 579.3 646.0 555.3A8 8 0 0 0 630.0 556.7Z"/>
      <path d="M630.6 607.2Q593.6 657.2 500 640Q606.4 666.8 643.4 616.8A8 8 0 0 0 630.6 607.2Z"/>
      <path d="M631.1 617.4Q670.1 659.4 752 616Q681.9 648.6 642.9 606.6A8 8 0 0 0 631.1 617.4Z"/>
      <ellipse cx="478" cy="572" rx="9" ry="9"/>
      <ellipse cx="520" cy="556" rx="9" ry="9"/>
      <ellipse cx="516" cy="596" rx="9" ry="9"/>
      <ellipse cx="752" cy="540" rx="7" ry="9"/>
      <ellipse cx="768" cy="570" rx="7" ry="9"/>
      </g>
      <g fill="#000">
      <ellipse cx="462" cy="392" rx="24" ry="24"/>
      <ellipse cx="732" cy="380" rx="15" ry="19"/>
      <ellipse cx="606" cy="508" rx="14" ry="8" transform="rotate(24 606 508)"/>
      <ellipse cx="672" cy="506" rx="12" ry="8" transform="rotate(-24 672 506)"/>
      </g>
      </g>
      </mask>
      <rect width="1000" height="1000" fill="currentColor" mask="url(#seal)"/>
    </svg>
  );
}
