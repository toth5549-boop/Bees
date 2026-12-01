import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { t as murabbiSession } from "./murabbi-guard-DHw6L76Z.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/murabbi-ai-o0TpNj92.js
function asRequest(input) {
	const raw = input && typeof input === "object" ? input : {};
	const provider = String(raw.provider || "builtin");
	const mode = String(raw.mode || "chat");
	const images = Array.isArray(raw.images) ? raw.images.slice(0, 4) : [];
	return {
		mode: mode === "translate" || mode === "vision" || mode === "ping" ? mode : "chat",
		provider: provider === "gemini" || provider === "xai" || provider === "openai" || provider === "openrouter" || provider === "groq" ? provider : "builtin",
		apiKey: String(raw.apiKey || "").trim().slice(0, 500),
		model: String(raw.model || "").trim().slice(0, 120),
		prompt: String(raw.prompt || "").slice(0, 4e3),
		images: images.map((item) => {
			const img = item && typeof item === "object" ? item : {};
			return {
				mime: String(img.mime || "image/jpeg").replace(/[^\w/+.-]/g, "").slice(0, 40) || "image/jpeg",
				data: String(img.data || "").replace(/\s/g, "").slice(0, 12e5)
			};
		}).filter((img) => img.data.length > 20)
	};
}
function parseTranslations(text) {
	const cleaned = text.replace(/```json|```/gi, "").trim();
	const start = cleaned.indexOf("{");
	const end = cleaned.lastIndexOf("}");
	if (start < 0 || end <= start) return {};
	try {
		const obj = JSON.parse(cleaned.slice(start, end + 1));
		return {
			en: typeof obj.en === "string" ? obj.en.slice(0, 2e3) : void 0,
			am: typeof obj.am === "string" ? obj.am.slice(0, 2e3) : void 0
		};
	} catch {
		return {};
	}
}
async function postJson(url, headers, body) {
	const response = await fetch(url, {
		method: "POST",
		headers,
		body: JSON.stringify(body),
		signal: AbortSignal.timeout(22e3)
	});
	let json = null;
	try {
		json = await response.json();
	} catch {
		json = null;
	}
	return {
		ok: response.ok,
		status: response.status,
		json
	};
}
function chatText(json) {
	const message = json?.choices?.[0]?.message;
	return message?.content || message?.reasoning || "";
}
function geminiText(json) {
	return json?.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("\n") || "";
}
var windowStart = Date.now();
var callsInWindow = 0;
function withinRateLimit() {
	const now = Date.now();
	if (now - windowStart > 6e4) {
		windowStart = now;
		callsInWindow = 0;
	}
	callsInWindow += 1;
	return callsInWindow <= 20;
}
async function complete(req) {
	if (!withinRateLimit()) return {
		ok: false,
		error: "rate_limit"
	};
	const builtinKey = process.env.XAI_API_KEY || "";
	const provider = req.provider === "builtin" ? "xai" : req.provider;
	const apiKey = req.provider === "builtin" ? builtinKey : req.apiKey;
	if (!apiKey) return {
		ok: false,
		error: req.provider === "builtin" ? "no_builtin" : "missing_key"
	};
	if (req.mode !== "ping" && !req.prompt.trim() && req.images.length === 0) return {
		ok: false,
		error: "empty"
	};
	const translatePrompt = "Translate this Saudi beekeeping note from Arabic into English and Amharic. Return ONLY JSON {\"en\":\"...\",\"am\":\"...\"} with no markdown.\nArabic:\n" + req.prompt;
	const userText = req.mode === "ping" ? "Reply with the single word OK." : req.mode === "translate" ? translatePrompt : req.prompt;
	const maxTokens = req.mode === "ping" ? 16 : req.mode === "translate" ? 360 : req.mode === "vision" ? 900 : 520;
	try {
		if (provider === "gemini") {
			const model = req.model && req.model.startsWith("gemini") ? req.model : "gemini-2.5-flash";
			const parts = [{ text: userText }];
			req.images.forEach((img) => parts.push({ inline_data: {
				mime_type: img.mime,
				data: img.data
			} }));
			const result = await postJson(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
				"Content-Type": "application/json",
				"x-goog-api-key": apiKey
			}, {
				contents: [{ parts }],
				generationConfig: { maxOutputTokens: maxTokens }
			});
			if (!result.ok) {
				const body = result.json;
				const message = typeof body?.error === "string" ? body.error : body?.error?.message || "";
				const brief = String(message).replace(/\s+/g, " ").slice(0, 140);
				return {
					ok: false,
					error: "provider_" + result.status + (brief ? ":" + brief : "")
				};
			}
			const text = geminiText(result.json).trim();
			if (req.mode === "translate") {
				const translated = parseTranslations(text);
				if (!translated.en || !translated.am) return {
					ok: false,
					error: "bad_translation"
				};
				return {
					ok: true,
					text,
					en: translated.en,
					am: translated.am
				};
			}
			return text ? {
				ok: true,
				text
			} : {
				ok: false,
				error: "empty_reply"
			};
		}
		const groq = provider === "groq";
		const openrouter = provider === "openrouter";
		const model = req.model || (groq ? "openai/gpt-oss-120b" : openrouter ? "openai/gpt-4o" : provider === "openai" ? "gpt-4o-mini" : "grok-4.5");
		const content = [{
			type: "text",
			text: userText
		}];
		if (!groq) req.images.forEach((img) => {
			content.push({
				type: "image_url",
				image_url: { url: `data:${img.mime};base64,${img.data}` }
			});
		});
		const url = groq ? "https://api.groq.com/openai/v1/chat/completions" : openrouter ? "https://openrouter.ai/api/v1/chat/completions" : provider === "openai" ? "https://api.openai.com/v1/chat/completions" : "https://api.x.ai/v1/chat/completions";
		const headers = {
			"Content-Type": "application/json",
			Authorization: `Bearer ${apiKey}`
		};
		if (openrouter) {
			headers["HTTP-Referer"] = "https://openrouter.ai";
			headers["X-Title"] = "المربي الذكي";
		}
		const result = await postJson(url, headers, {
			model,
			max_tokens: maxTokens,
			messages: [{
				role: "user",
				content
			}]
		});
		if (!result.ok) {
			const body = result.json;
			const message = typeof body?.error === "string" ? body.error : body?.error?.message || "";
			const brief = String(message).replace(/\s+/g, " ").slice(0, 140);
			return {
				ok: false,
				error: "provider_" + result.status + (brief ? ":" + brief : "")
			};
		}
		const text = chatText(result.json).trim();
		if (req.mode === "translate") {
			const translated = parseTranslations(text);
			if (!translated.en || !translated.am) return {
				ok: false,
				error: "bad_translation"
			};
			return {
				ok: true,
				text,
				en: translated.en,
				am: translated.am
			};
		}
		return text ? {
			ok: true,
			text
		} : {
			ok: false,
			error: "empty_reply"
		};
	} catch (error) {
		console.error("[murabbi-ai]", error);
		return {
			ok: false,
			error: "unreachable"
		};
	}
}
var murabbiAiComplete_createServerFn_handler = createServerRpc({
	id: "a6db9084c85dde7afbfb691e5e21574e630c94479347b8524e8015ff540c5401",
	name: "murabbiAiComplete",
	filename: "src/lib/murabbi-ai.ts"
}, (opts) => murabbiAiComplete.__executeServer(opts));
var murabbiAiComplete = createServerFn({ method: "POST" }).middleware([murabbiSession]).validator((input) => asRequest(input)).handler(murabbiAiComplete_createServerFn_handler, async ({ data }) => {
	return complete(data);
});
//#endregion
export { murabbiAiComplete_createServerFn_handler };
