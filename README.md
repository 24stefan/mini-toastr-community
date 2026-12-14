# mini-toastr-community


A small, non-blocking notification library. No dependencies, no framework, just toasts.

This is a community-maintained continuation of [mini-toastr][1] by Sergei Panfilov. 

## What's new

- **Actively maintained again.** The original is deprecated; this one isn't.
- **ESM and CommonJS.** `import` or `require`, both work.
- **Safe to import anywhere.** Nothing touches the DOM until you call `init()`, so SSR and Node no longer crash on import.
- **Safer by default.** Messages are rendered as text, icon attributes like `onerror` are rejected, and prototype pollution through style config is blocked.
- **CSP friendly.** Pass a `nonce` and the injected `<style>` plays nicely with strict policies.
- **Accessible.** Toasts get `role="alert"` / `role="status"` and the container is an `aria-live` region.
- **Bug fixes.** Callbacks fire once (when the toast is removed), the fade-out no longer double-runs on click, calling `init()` twice no longer duplicates the container, and `setIcon` no longer mutates what you pass in.
- **Smaller and simpler.** Still a single file, still zero dependencies, but the CSS generator is now plain and readable, and the build tooling is gone.
- **Modern tooling.** Node 20.19+, ESLint 9, `node:test`, GitHub Actions.

## Installation

```shell
npm i mini-toastr-community
```

```JS
import miniToastr from 'mini-toastr-community' // ESM
const miniToastr = require('mini-toastr-community') // CommonJS (Node 20.19+ / 22.12+)
```

Then init it:

```JS
miniToastr.init() // config can be passed here: miniToastr.init(config)
```

If you forget, the first toast will call `init()` for you.

## Usage

```JS
miniToastr.success(message, title, timeout, cb, config)
miniToastr.info(message, title, timeout, cb, config)
miniToastr.warn(message, title, timeout, cb, config)
miniToastr.error(message, title, timeout, cb, config)
```

You can add your own types: `miniToastr.init({types: {debug: 'debug'}})` and then `miniToastr.debug(message, title, timeout, cb, config)`.
Names that clash with built-ins (`init`, `config`, `showMessage`, `setIcon`, `isInitialised`) are rejected.

## Methods arguments

| Name | Type | Default | Required | Description |
|---|---|---|---|---|
| `message` | `String` | `undefined` | Yes | Message in notification |
| `title` | `String` | `undefined` | No | Title for notification |
| `timeout` | `Number` | `3000` | No | Time before notification is gone |
| `cb` | `Function` | `undefined` | No | Called once, when the notification is removed |
| `config` | `Object` | `undefined` | No | Local config for this method call |

## Global config

Default config:

```JS
const defaultConfig = {
  types: {ERROR, WARN, SUCCESS, INFO},
  animation: fadeOut,
  timeout: 3000,
  icons: {},
  appendTarget: null, // document.body on init
  node: null, // a new div on init
  allowHtml: false,
  nonce: null,
  style: {
    // Styles
  }
}
```

| Name | Type | Default | Description |
|---|---|---|---|
| `types` | `Object` | `{error: 'error', warn: 'warn', success: 'success', info: 'info'}` | Methods available on `miniToastr`, e.g. `miniToastr.success()` |
| `animation` | `Function` | `fadeOut` | Function that removes a notification. Can be overridden |
| `timeout` | `Number` | `3000` | Notification time of life |
| `appendTarget` | `Node` | `document.body` | DOM element miniToastr will be attached to |
| `node` | `Node` | `document.createElement('div')` | DOM element for the notifications container |
| `allowHtml` | `Boolean` | `false` | Render messages and titles as HTML. **Only use with content you trust** |
| `nonce` | `String` | `null` | CSP nonce for the injected `<style>` element |
| `style` | `Object` | Object of objects | Styles applied to notifications (translated from JS to CSS) |

## Notifications structure

```HTML
<!-- Container -->
<div id="mini-toastr" class="mini-toastr" aria-live="polite">

    <!-- Notification 1 -->
    <div class="mini-toastr__notification -error" role="alert">
        <div class="mini-toastr-notification__title">My Title</div>
        <div class="mini-toastr-notification__message">My message</div>
    </div>

    <!-- Notification 2 -->
    <div class="mini-toastr__notification -success" role="status">
        <div class="mini-toastr-notification__title">My Title 2</div>
        <i class="your_class mini-toastr-notification__icon"></i> <!-- "img" or whatever works too -->
        <div class="mini-toastr-notification__message">My message 2</div>
    </div>
</div>
```

Override these classes in your own CSS, or in the global config:

```JS
miniToastr.init({
  style: {
    '.mini-toastr__notification': {
      '.mini-toastr-notification__message': {
        'border-radius': '5px',
        color: 'red'
      }
    }
  }
})
```

## Adding an icon

```JS
// Any font icon
miniToastr.setIcon('error', 'i', {'class': 'fa fa-warning'})
miniToastr.setIcon('info', 'i', {'class': 'fa fa-info-circle'})

// Or an image (or any other element)
miniToastr.setIcon('warn', 'img', {src: 'assets/img/demo-warn.png', style: 'vertical-align: bottom;'})
```

`setIcon` takes three params:

- `type` (`String`) - `error`, `info`, `success`, `warn`, or one of your own types
- `nodeType` (`String`) - what kind of element to create, e.g. `i` or `img`
- `attrs` (`Object`) - attributes such as `class`, `style` or `src`. Event handler attributes (`on*`) are ignored

Call it after `init()`. Your `class` gets `mini-toastr-notification__icon` appended, so you can style every icon from CSS.

## Security

Messages and titles are inserted as text. If you turn on `allowHtml`, escaping is on you. Please don't pass user input through it.

## Browser support

Any browser with ES2015+ support. No polyfills needed.



## Contributing

Issues and PRs are welcome.

```shell
npm install
npm test
npm run lint
```

## License

MIT License

Copyright (c) 2016 Sergei Panfilov
Copyright (c) 2026 mini-toastr-community contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Legal Disclaimer

This project is provided "as is", without warranty of any kind. The authors and contributors disclaim all liability for any damages arising from its use, inability to use, or performance. Users are responsible for ensuring compliance with applicable laws and regulations in their jurisdiction, including but not limited to:

- European Union: Cyber Resilience Act (CRA) and Artificial Intelligence Act (AI Act)
- United States: Uniform Commercial Code (UCC) and Export Administration Regulations (EAR)
- China: Cybersecurity Law
- India: Information Technology Act

For details, see the full [DISCLAIMER.md](DISCLAIMER.md) file.

[1]: https://github.com/se-panfilov/mini-toastr