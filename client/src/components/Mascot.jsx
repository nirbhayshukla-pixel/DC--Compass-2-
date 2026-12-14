import React from 'react'

/**
 * A lightweight, responsive vector interpretation of the Dream Catalyzer
 * cloud-and-ladder mascot supplied by the brand team.
 */
export default function Mascot({ className = '', title = 'Dream Catalyzer mascot' }) {
  return (
    <svg className={className} viewBox="0 0 360 430" role="img" aria-labelledby="dc-mascot-title" xmlns="http://www.w3.org/2000/svg">
      <title id="dc-mascot-title">{title}</title>
      <defs>
        <linearGradient id="mascot-green" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a8e75a"/><stop offset=".48" stopColor="#3f9e42"/><stop offset="1" stopColor="#17643d"/>
        </linearGradient>
        <linearGradient id="mascot-lime" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#c4f36d"/><stop offset="1" stopColor="#3d9a3e"/>
        </linearGradient>
        <linearGradient id="mascot-shoe" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fff"/><stop offset="1" stopColor="#dce4dc"/>
        </linearGradient>
        <filter id="mascot-shadow" x="-30%" y="-30%" width="160%" height="170%">
          <feGaussianBlur stdDeviation="8"/>
        </filter>
      </defs>
      <ellipse cx="178" cy="405" rx="115" ry="12" fill="#173e2c" opacity=".13" filter="url(#mascot-shadow)"/>
      <g className="mascot-body">
        <path d="M112 254 C76 270 59 283 70 301 C79 315 101 313 120 299" fill="none" stroke="#17643d" strokeWidth="22" strokeLinecap="round"/>
        <path d="M112 254 C76 270 59 283 70 301 C79 315 101 313 120 299" fill="none" stroke="url(#mascot-green)" strokeWidth="15" strokeLinecap="round"/>
        <path d="M247 248 C280 254 300 242 308 221 C312 208 306 195 300 184" fill="none" stroke="#17643d" strokeWidth="22" strokeLinecap="round"/>
        <path d="M247 248 C280 254 300 242 308 221 C312 208 306 195 300 184" fill="none" stroke="url(#mascot-green)" strokeWidth="15" strokeLinecap="round"/>
        <g className="mascot-wave">
          <path d="M293 184 C285 173 282 159 289 149 C294 142 300 145 301 154 L305 166 L310 143 C312 133 321 132 323 142 L321 163 L330 148 C336 140 344 146 340 156 L329 181 C324 193 312 198 301 192Z" fill="#fff" stroke="#d6ddd7" strokeWidth="4" strokeLinejoin="round"/>
          <path d="M305 164 L312 179 M321 163 L318 181" stroke="#d1d9d2" strokeWidth="3" strokeLinecap="round"/>
        </g>
        <path d="M116 293 L104 365 Q102 379 116 381 L143 382 L156 294Z" fill="url(#mascot-green)" stroke="#276d3b" strokeWidth="5"/>
        <path d="M213 292 L218 366 Q219 380 233 380 L255 378 L246 290Z" fill="url(#mascot-green)" stroke="#276d3b" strokeWidth="5"/>
        <path d="M103 370 Q80 370 72 387 Q68 400 88 403 L149 403 Q159 401 153 389 L142 375Z" fill="url(#mascot-shoe)" stroke="#b9c7bb" strokeWidth="4"/>
        <path d="M215 372 Q198 378 198 393 Q199 405 215 405 L276 405 Q289 402 282 389 L259 373Z" fill="url(#mascot-shoe)" stroke="#b9c7bb" strokeWidth="4"/>
        <path d="M90 386 L132 386 M218 386 L263 386" stroke="#38894b" strokeWidth="5" strokeLinecap="round"/>
        <path d="M99 378 L126 378 M226 378 L252 378" stroke="#38894b" strokeWidth="4" strokeLinecap="round"/>
        <path d="M105 270 L109 345 M245 269 L240 345" stroke="#195f3b" strokeWidth="17" strokeLinecap="round"/>
        <path d="M105 270 L109 345 M245 269 L240 345" stroke="url(#mascot-lime)" strokeWidth="12" strokeLinecap="round"/>
        <g stroke="#276e3d" strokeWidth="4" strokeLinecap="round">
          <path d="M111 290 L241 290"/><path d="M109 311 L242 311"/><path d="M108 332 L241 332"/><path d="M106 353 L239 353"/>
        </g>
        <g stroke="url(#mascot-lime)" strokeWidth="12" strokeLinecap="round">
          <path d="M111 287 L241 287"/><path d="M109 308 L242 308"/><path d="M108 329 L241 329"/><path d="M106 350 L239 350"/>
        </g>
        <path d="M105 58 C126 25 184 13 226 35 C245 45 254 60 254 78 C282 83 303 108 301 137 C326 155 329 194 308 218 C291 237 270 244 242 242 L104 242 C68 242 43 219 42 187 C21 166 27 128 51 111 C56 83 77 65 105 58Z" fill="#145d3b" stroke="#145d3b" strokeWidth="9" strokeLinejoin="round"/>
        <path d="M105 58 C126 25 184 13 226 35 C245 45 254 60 254 78 C282 83 303 108 301 137 C326 155 329 194 308 218 C291 237 270 244 242 242 L104 242 C68 242 43 219 42 187 C21 166 27 128 51 111 C56 83 77 65 105 58Z" fill="#fff" stroke="url(#mascot-green)" strokeWidth="12" strokeLinejoin="round"/>
        <path d="M101 94 Q114 81 132 84" stroke="#174b36" strokeWidth="6" fill="none" strokeLinecap="round"/>
        <path d="M219 88 Q236 88 247 101" stroke="#174b36" strokeWidth="6" fill="none" strokeLinecap="round"/>
        <ellipse cx="127" cy="133" rx="19" ry="25" fill="#102f25"/>
        <ellipse cx="217" cy="133" rx="19" ry="25" fill="#102f25"/>
        <ellipse cx="131" cy="128" rx="8" ry="12" fill="#fff"/>
        <ellipse cx="221" cy="128" rx="8" ry="12" fill="#fff"/>
        <circle cx="139" cy="143" r="4" fill="#fff"/><circle cx="229" cy="143" r="4" fill="#fff"/>
        <ellipse cx="91" cy="170" rx="17" ry="8" fill="#f5a4a4" opacity=".45"/>
        <ellipse cx="255" cy="170" rx="17" ry="8" fill="#f5a4a4" opacity=".45"/>
        <path d="M161 164 Q181 181 202 164 Q198 194 180 194 Q165 190 161 164Z" fill="#e84d50"/>
        <path d="M169 169 Q181 176 194 169" stroke="#fff" strokeWidth="4" strokeLinecap="round"/>
        <path d="M68 218 Q88 226 105 213" stroke="#d7e8d9" strokeWidth="5" fill="none" strokeLinecap="round"/>
      </g>
      <g className="mascot-star">
        <path d="M280 52 Q287 81 316 88 Q287 95 280 125 Q273 95 244 88 Q273 81 280 52Z" fill="#d6f66d" stroke="#56a83d" strokeWidth="5" strokeLinejoin="round"/>
        <path d="M280 65 Q285 83 303 88 Q285 93 280 111 Q275 93 257 88 Q275 83 280 65Z" fill="#f5ffbd" opacity=".65"/>
      </g>
    </svg>
  )
}
