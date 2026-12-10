(function () {
  const htmlTagPattern = /<!--[\s\S]*?-->|<![A-Za-z][^>]*>|<\/?[A-Za-z][\w:-]*(?:\s+[^<>]*?)?\s*\/?>/;
  const htmlTagCountPattern = /<!--[\s\S]*?-->|<![A-Za-z][^>]*>|<\/?[A-Za-z][\w:-]*(?:\s+[^<>]*?)?\s*\/?>/g;
  const cssPropertyPattern = /\b(?:background(?:-[a-z-]+)?|border(?:-[a-z-]+)?|color|column-[a-z-]+|cursor|display|float|font(?:-[a-z-]+)?|grid-[a-z-]+|height|list-style(?:-[a-z-]+)?|margin(?:-[a-z-]+)?|max-[a-z-]+|min-[a-z-]+|overflow|padding(?:-[a-z-]+)?|position|text-[a-z-]+|visibility|width)\s*:\s*[A-Za-z0-9#.%(),_'"\-\s]+;?/i;
  const cssBlockPattern = /^\s*(?:[.#]?[A-Za-z_-][\w-]*(?:\s+[.#]?[A-Za-z_-][\w-]*)*)\s*\{[^{}]*\}\s*$/;
  const cssDeclarationPattern = /^\s*(?:[A-Za-z-]+\s*:\s*[^;\n]+;?\s*)+$/;
  const jsPattern = /\b(?:const|let|var)\s+[$\w]+\s*=\s*[^،؛؟\n;]+;?|\b(?:document\.(?:write|getElementById)|alert|prompt|console\.log)\s*\([^()\n]*\)|\b(?:if|for|while|switch)\s*\([^()\n]*\)|\bcase\s+["'][^"'\n]+["']\s*:\s*[^،؛؟\n]+|\b[\w$]+(?:\.[\w$]+)*(?:\.valueAsNumber|\.value|\.textContent)\b|(?:===|!==|=>)/;
  const fileNamePattern = /\bbootstrap(?:\.[\w-]+)*\.(?:css|js)\b|\b[\w-]+(?:\.[\w-]+)*\.(?:html?|css|mjs|cjs|js|jpe?g|png|gif|svg|webp|avif|bmp|tiff?|ico|mp3|wav|ogg|aac|flac|m4a|opus|mp4|webm|mov|avi|mkv|mpeg|mpg|3gp)\b/gi;
  const codeKeywords = new Set([
    "const", "let", "var", "if", "else", "for", "while", "switch", "case", "break",
    "function", "return", "alert", "prompt", "true", "false", "null", "undefined",
    "new", "document", "console", "class", "this"
  ]);
  const cssProperties = new Set([
    "background", "background-color", "background-image", "background-position", "background-repeat",
    "border", "border-color", "border-radius", "border-style", "border-width", "color", "column-count",
    "column-gap", "column-rule", "cursor", "display", "float", "font-family", "font-size", "font-style",
    "font-weight", "grid-column-start", "grid-column-end", "grid-gap", "grid-row-start", "grid-row-end",
    "grid-template-columns", "grid-template-rows", "height", "list-style", "list-style-image",
    "list-style-position", "list-style-type", "margin", "margin-bottom", "margin-left", "margin-right",
    "margin-top", "max-height", "max-width", "min-height", "min-width", "overflow", "padding",
    "position", "text-align", "text-decoration", "text-indent", "text-transform", "visibility", "width"
  ]);
  const voidHtmlElements = new Set([
    "area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"
  ]);

  function detectLanguage(code) {
    if (/\b(?:const|let|var|function|alert|prompt|console\.|document\.|if\s*\(|for\s*\(|switch\s*\(|===|!==|=>)/.test(code)) {
      return "javascript";
    }
    if (htmlTagPattern.test(code)) {
      return "html";
    }
    if (cssBlockPattern.test(code) || cssPropertyPattern.test(code)) {
      return "css";
    }
    return "javascript";
  }

  function appendText(parent, text) {
    if (text) {
      parent.appendChild(document.createTextNode(text));
    }
  }

  function appendFileNames(parent, source) {
    let cursor = 0;
    let match;
    fileNamePattern.lastIndex = 0;

    while ((match = fileNamePattern.exec(source)) !== null) {
      appendText(parent, source.slice(cursor, match.index));
      const fileName = match[0];
      const lowerCaseName = fileName.toLowerCase();
      const extension = lowerCaseName.slice(lowerCaseName.lastIndexOf(".") + 1);
      const fileType = lowerCaseName.startsWith("bootstrap.")
        ? "bootstrap"
        : /^(?:html?)$/.test(extension)
          ? "html"
          : extension === "css"
            ? "css"
            : /^(?:mjs|cjs|js)$/.test(extension)
              ? "javascript"
              : "media";
      const badge = document.createElement("span");
      badge.className = `exam-file-badge exam-file-${fileType}`;
      badge.dir = "ltr";
      badge.textContent = fileName;
      parent.appendChild(badge);
      cursor = fileNamePattern.lastIndex;
    }

    appendText(parent, source.slice(cursor));
  }

  function addToken(parent, token, className) {
    const span = document.createElement("span");
    span.className = `exam-token ${className}`;
    span.textContent = token;
    parent.appendChild(span);
  }

  function addHtmlLineBreak(parent) {
    parent.appendChild(document.createElement("wbr"));
  }

  function appendHighlightedCode(codeElement, source, language) {
    const pattern = language === "html"
      ? /<!--[\s\S]*?-->|<![A-Za-z][^>]*>|<\/?[A-Za-z][\w:-]*|[\w:-]+(?=\s*=)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/?>/g
      : /\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|#[0-9a-fA-F]{3,8}\b|\b(?:const|let|var|if|else|for|while|switch|case|break|function|return|alert|prompt|console|document|new|true|false|null|undefined)\b|\b\d+(?:\.\d+)?(?:px|%|em|rem|vh|vw)?\b|[A-Za-z_$][\w$-]*|[{}()[\].,:;=<>+*/%-]/g;
    let cursor = 0;
    let match;
    let cssValuePending = false;

    while ((match = pattern.exec(source)) !== null) {
      appendText(codeElement, source.slice(cursor, match.index));
      const token = match[0];
      let className = "exam-token-punctuation";

      if (language === "html") {
        if (token.startsWith("<!--")) {
          className = "exam-token-comment";
        } else if (token.startsWith("<")) {
          className = "exam-token-tag";
        } else if (token.startsWith("\"") || token.startsWith("'")) {
          className = "exam-token-string";
        } else if (!token.startsWith("/") && !token.startsWith(">")) {
          className = "exam-token-attribute";
        }
      } else if (token.startsWith("/*") || token.startsWith("//")) {
        className = "exam-token-comment";
      } else if (token.startsWith("\"") || token.startsWith("'") || token.startsWith("`")) {
        className = "exam-token-string";
      } else if (token.startsWith("#") || /^\d/.test(token)) {
        className = "exam-token-number";
      } else if (codeKeywords.has(token)) {
        className = "exam-token-keyword";
      } else if (language === "css" && cssProperties.has(token.toLowerCase())) {
        className = "exam-token-property";
        cssValuePending = true;
      } else if (language === "css" && cssValuePending && /^[A-Za-z_-]/.test(token)) {
        className = "exam-token-value";
      } else if (language === "css" && /^\s*\{/.test(source.slice(match.index + token.length))) {
        className = "exam-token-selector";
      } else if (language === "javascript" && /^\s*\(/.test(source.slice(match.index + token.length))) {
        className = "exam-token-function";
      }

      addToken(codeElement, token, className);
      if (language === "html" && (token === ">" || token === "/>")) {
        addHtmlLineBreak(codeElement);
      }
      if (language === "css" && (token === ";" || token === "}")) {
        cssValuePending = false;
      }
      cursor = match.index + token.length;
    }
    appendText(codeElement, source.slice(cursor));
  }

  function appendCode(parent, source, language, block) {
    const code = document.createElement("code");
    code.className = "exam-code";
    code.dir = "ltr";
    appendHighlightedCode(code, source, language);

    if (block) {
      const pre = document.createElement("pre");
      pre.className = "exam-code-block";
      pre.dataset.language = language.toUpperCase();
      pre.appendChild(code);
      parent.appendChild(pre);
      return;
    }

    const inline = document.createElement("span");
    inline.className = `exam-inline-code exam-inline-${language}`;
    inline.dir = "ltr";
    inline.appendChild(code);
    parent.appendChild(inline);
  }

  function findHtmlSnippetMatches(source) {
    const tagPattern = /<\/?([A-Za-z][\w:-]*)\b[^>]*>/g;
    const matches = [];
    const stack = [];
    let start = -1;
    let tagCount = 0;
    let tag;

    while ((tag = tagPattern.exec(source)) !== null) {
      const rawTag = tag[0];
      const tagName = tag[1].toLowerCase();
      if (rawTag.startsWith("</")) {
        if (stack[stack.length - 1] !== tagName) continue;
        stack.pop();
        tagCount += 1;
        if (!stack.length) {
          const end = tagPattern.lastIndex;
          if (tagCount >= 4) {
            matches.push({ start, end, code: source.slice(start, end), priority: -1, block: true });
          }
          start = -1;
          tagCount = 0;
        }
      } else {
        const isVoid = voidHtmlElements.has(tagName) || /\/\s*>$/.test(rawTag);
        if (!stack.length) start = tag.index;
        tagCount += 1;
        if (!isVoid) stack.push(tagName);
        else if (!stack.length) {
          start = -1;
          tagCount = 0;
        }
      }
    }

    return matches;
  }

  function isStandaloneCode(source) {
    const trimmed = source.trim();
    if (!trimmed) return false;

    if (htmlTagPattern.test(trimmed)) {
      htmlTagPattern.lastIndex = 0;
      const tags = trimmed.match(htmlTagCountPattern) || [];
      htmlTagCountPattern.lastIndex = 0;
      return trimmed.startsWith("<") && trimmed.endsWith(">") && (tags.length > 1 || trimmed.length > 24);
    }
    htmlTagPattern.lastIndex = 0;

    const hasArabicText = /[\u0600-\u06ff]/.test(trimmed);
    const startsLikeJavaScript = /^(?:const|let|var|function|if\s*\(|for\s*\(|while\s*\(|switch\s*\(|case\s+|return\b|console\.|document\.|alert\s*\(|prompt\s*\(|[$\w]+(?:\.[\w$]+)*\s*(?:\+\+|--|===|!==|=>|[+\-*\/]?=))/i.test(trimmed);
    return !hasArabicText && (
      cssBlockPattern.test(trimmed)
      || (cssDeclarationPattern.test(trimmed) && cssPropertyPattern.test(trimmed))
      || (startsLikeJavaScript && jsPattern.test(trimmed) && (trimmed.includes(";") || /[{}]/.test(trimmed) || trimmed.length > 35))
    );
  }

  function isCodeLine(line) {
    const trimmed = line.trim();
    if (!trimmed) return false;
    if (htmlTagPattern.test(trimmed) && trimmed.startsWith("<") && trimmed.endsWith(">")) return true;
    htmlTagPattern.lastIndex = 0;
    return /^(?:[.#]?[\w-]+\s*\{|[\w-]+\s*:\s*[A-Za-z#"'0-9-]|[{}]\s*;?|(?:const|let|var|function|if|else|for|while|switch|case\b|default\b|break\b|return|console\.|alert\(|prompt\(|document\.))/i.test(trimmed)
      || /^[\w$.]+\s*(?:\+\+|--|===|!==|=>|[+\-*\/]?=)/.test(trimmed);
  }

  function appendInlineText(parent, source) {
    const patterns = [
      /`([^`\n]+)`/g,
      /<([A-Za-z][\w:-]*)(?:\s+[^<>]*?)?>[^<>]*<\/\1\s*>/gi,
      /<!--[\s\S]*?-->|<![A-Za-z][^>]*>|<\/?[A-Za-z][\w:-]*(?:\s+[^<>]*?)?\s*\/?>/g,
      /(?:[.#][A-Za-z_-][\w-]*|[A-Za-z][\w-]*)\s*\{[^{}]*\}/g,
      /\b(?:background(?:-[a-z-]+)?|border(?:-[a-z-]+)?|color|column-[a-z-]+|cursor|display|float|font(?:-[a-z-]+)?|grid-[a-z-]+|height|list-style(?:-[a-z-]+)?|margin(?:-[a-z-]+)?|max-[a-z-]+|min-[a-z-]+|overflow|padding(?:-[a-z-]+)?|position|text-[a-z-]+|visibility|width)\s*:\s*[A-Za-z0-9#.%(),_'"\-\s]{1,60};?/gi,
      /\b(?:const|let|var)\s+[$\w]+\s*=\s*[^،؛؟\n;]+;?|\b(?:document\.(?:write|getElementById)|alert|prompt|console\.log)\s*\([^()\n]*\)|\b(?:if|for|while|switch)\s*\([^()\n]*\)|\bcase\s+["'][^"'\n]+["']\s*:\s*[^،؛؟\n]+|\b[\w$]+(?:\.[\w$]+)*(?:\.valueAsNumber|\.value|\.textContent)\b|(?:===|!==|=>)/g
    ];
    const matches = findHtmlSnippetMatches(source);
    patterns.forEach((pattern, priority) => {
      pattern.lastIndex = 0;
      let match;
      while ((match = pattern.exec(source)) !== null) {
        const code = match[1] !== undefined && priority === 0 ? match[1] : match[0];
        const start = match.index;
        const end = match.index + match[0].length;
        matches.push({ start, end, code, priority });
        if (match[0].length === 0) pattern.lastIndex += 1;
      }
    });
    matches.sort((first, second) => first.start - second.start || first.priority - second.priority);

    let cursor = 0;
    matches.forEach((match) => {
      if (match.start < cursor) return;
      appendFileNames(parent, source.slice(cursor, match.start));
      const language = detectLanguage(match.code);
      appendCode(parent, match.code, language, match.block === true);
      cursor = match.end;
    });
    appendFileNames(parent, source.slice(cursor));
  }

  function render(target, value) {
    const source = String(value == null ? "" : value);
    target.replaceChildren();

    const fencePattern = /```(html|css|javascript|js)?[ \t]*\r?\n?([\s\S]*?)```/gi;
    let cursor = 0;
    let fence;
    let foundFence = false;
    while ((fence = fencePattern.exec(source)) !== null) {
      foundFence = true;
      appendInlineText(target, source.slice(cursor, fence.index));
      const language = fence[1] ? fence[1].toLowerCase().replace("js", "javascript") : detectLanguage(fence[2]);
      appendCode(target, fence[2], language, true);
      cursor = fence.index + fence[0].length;
    }
    if (foundFence) {
      appendInlineText(target, source.slice(cursor));
      return;
    }

    if (isStandaloneCode(source)) {
      appendCode(target, source.trim(), detectLanguage(source), true);
      return;
    }

    const lines = source.split("\n");
    for (let index = 0; index < lines.length;) {
      if (!isCodeLine(lines[index])) {
        appendInlineText(target, lines[index]);
        index += 1;
      } else {
        const codeLines = [];
        while (index < lines.length && isCodeLine(lines[index])) {
          codeLines.push(lines[index]);
          index += 1;
        }
        appendCode(target, codeLines.join("\n"), detectLanguage(codeLines.join("\n")), true);
      }
      if (index < lines.length || source.endsWith("\n")) {
        appendText(target, "\n");
      }
    }
  }

  window.ExamCodeFormatter = { render };
}());
