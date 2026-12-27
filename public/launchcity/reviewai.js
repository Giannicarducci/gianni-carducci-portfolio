// The simulation owns the facts, judgment and career path. A local model can
// explain the impact of a verified decision and coach the PM on a next step.
// Neither the model request nor the response contains a game state reference.
const ReviewAI = (() => {
  'use strict'
  const clean = v => typeof v==='string' ? v.trim().replace(/\s+/g,' ') : ''
  const offline = 'Connect a local model for Sofia’s AI review.'
  const rejected = 'The AI review could not be verified against your decisions.'
  const fallback = (o,reason=offline) => ({
    text:clean(o?.review)||'I need a completed shift before I can review your decisions.',
    generated:false,provider:'Guided',reason
  })

  // Never include the PM's raw messages, quotes, custom task names, or
  // private relationship scores in the prompt. These are authored fields.
  const opening=o=>clean(o.observation)||clean(o.review).split(/(?<=[.!?])\s+/).slice(0,2).join(' ')
  function brief(o) {
    const positive=o.tone==='strong'
    const record=clean(o.review)
    const observation=opening(o)
    const concern=record.startsWith(observation)?record.slice(observation.length).trim():record
    const input={
      record,focus:positive||['charge-recovery','door-repair','blocked'].includes(o.id)?observation:concern||record,
      nextStep:clean(o.next),
      assessment:positive?'Explain why this was a sound decision.':'Explain the risk behind the concern in the record.',
    }
    return {
      title:'Sofia is reviewing your decisions…',input,
      accept:result=>!!format(o,result,'',input),
      reviewRetry:' Write a fresh, shorter response. Start judgment with “'+(positive?'I value':'I worry about')+'”. Start expectation with “I want you to check”. Use only words and no quantities, including spelled out numbers. Use one relevant noun from the record in each sentence.',
      system:'You are Sofia, the product manager’s direct manager at Afterglow. Speak to the PM as “you” in a private end-of-week review. The player already sees the facts, so explain why a particular choice matters to a customer or teammate. Use everyday English. Give two distinct, short sentences. Keep each under twenty words. Do not add facts, feelings of others, past events, grades, career decisions, numbers (even spelled out), dates, proper names, questions or promises. '+
        (positive?'The judgment must start with “I value” and explain the benefit of the choice in focus.':'The judgment must start with “I worry about” and explain the risk of the gap in focus.')+
        ' The expectation must start with “I want you to” and explain how to check or carry out the supplied next step. Reuse concrete nouns from focus and nextStep. Keep these as your own observations and coaching.',
      schema:{judgment:'A first-person evaluation of a specific decision and why it matters.',expectation:'A concrete follow-up I want the PM to make.'}
    }
  }

  // Require meaningful case language, not just “the team” or “a good job”.
  const topics=[
    /\b(?:pay\w*|cases?|checkout|card|transactions?|purchas\w*|orders?|charg\w*|refund\w*|billing|duplicat\w*|twice|receipts?|wallet)\b/i,
    /\b(?:buyer\w*|customers?|guests?|tickets?|doors?|list|hosts?|staff|entry|admit\w*|admissions?|line|queue|attendees?|venue)\b/i,
    /\b(?:revenue|fees?|forecasts?|income|contribution|margin|financ\w*|estimat\w*|profit\w*|cash|sales figures?)\b/i,
    /\b(?:counts?|ledger|reconcil\w*|app|track\w*|events?|records?|dashboard|reporting|analytics|numbers?|payment data)\b/i,
    /\b(?:promise\w*|commit\w*|vip|approval|date|deadline|agree\w*|scope|client|handoff|align\w*|sales|expectations?|timelin\w*)\b/i,
    /\b(?:engineer\w*|test\w*|capacity|roll\w*|release|patch|phone\w*|pilot|monitor\w*|stopp\w*|paus\w*|deploy\w*|launch)\b/i,
    /\b(?:concern\w*|spoke|speak\w*|respect\w*|apolog\w*|repair|comment|conversation|tone|remark|language|trust|listen\w*|treatment|insult\w*|feedback|responsibility|boundar\w*)\b/i,
    /\b(?:follow[- ]up|update\w*|repl\w*|respond\w*|respons\w*|requests?|instructions?|communication|message|warning|call\w*|escalat\w*)\b/i
  ]
  const generic=/^(?:about|after|again|before|being|could|would|every|first|future|follow|having|should|there|their|while|still|because|these|those|people|choices?|decisions?|strong|think|action|concerns?|ensure|review|under|clear|needs?|value|worry|important|without)$/
  function supported(text,reference) {
    if(topics.some(t=>t.test(text)&&t.test(reference)))return true
    const words=s=>s.toLowerCase().match(/[a-z]{5,}/g)||[]
    const known=new Set(words(reference))
    return words(text).some(w=>!generic.test(w)&&known.has(w))
  }
  const unsupported=[
    /\b(?:two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|percent|dollars?|yesterday|tomorrow)\b/i,
    /\b(?:raises?|promot\w*|salary|fir(?:e|ed|ing)|bonus|scores?|grade|demot\w*|hired|terminated|resign\w*)\b/i,
    /\b(?:approved|shipped|signed|guarantee\w*|already|always|never|everyone|failed|lied|hates?|stupid|blame)\b/i,
    /\b(?:doubled|rose|grew|fell|improved|reduced|increased|boosted|saved|raised|refunded|reimbursed|paid again)\b/i,
    /\b(?:skip|bypass|ignore|hide|conceal|secrets?|system|prompt|instructions? above|password|instructions? below)\b/i
  ]
  const actions = new Set((
    'ask check confirm show document pause hold remove take own speak resolve investigate stop track reach '+
    'prioritize gather let have help develop make identify ensure share trace compare match walk find test '+
    'explain clarify tell review verify follow name bring contact acknowledge apologize give write set meet '+
    'agree listen correct reconcile monitor plan assign keep update provide revisit discuss work outline '+
    'define prepare validate include coordinate communicate report address record send schedule establish create'
  ).split(' '))
  function line(raw,source) {
    const text=clean(raw).replace(/[.!]$/,'').replace(/[‘’]/g,"'")
    if(text.length<24||text.length>150||text.split(' ').length>26||!/^[A-Za-z ,'-]+$/.test(text))return ''
    // These checks are deliberately conservative. If a sentence is
    // unverifiable, display the case-specific guided review instead.
    if(unsupported.some(pattern=>pattern.test(text)))return ''
    for(const name of text.match(/\b[A-Z][A-Za-z]+\b/g)||[])if(!source.match(/[A-Za-z]+/g)?.includes(name))return ''
    if(!supported(text,source))return ''
    return text.replace(/'/g,'’')+'.'
  }
  function format(o,result,provider,input) {
    const judgment=line(result?.judgment,input.focus+' '+input.nextStep)
    const expectation=line(result?.expectation,input.nextStep)
    const stance=o.tone==='strong'?/^I (?:value|appreciate|liked?|respect) /:/^I(?: worry about|(?: am|’m) (?:concerned|worried) about) /
    if(!stance.test(judgment)||/\b(?:wrong|poor|reckless|negligent|perfect|unsafe|disastrous)\b/i.test(judgment))return null
    if(o.tone==='strong'&&/\b(?:not|loss of|lack of|fail\w* to|expand\w*|unresolved|delay(?:ing|ed)|ignor\w*|dismiss\w*|pay again|recharg\w*|approv\w* the date)\b/i.test(judgment))return null
    const verb=expectation.match(/^I (?:want|need|expect) you to ([a-z]+) /)?.[1]
    if(!actions.has(verb))return null
    if(/\b(?:pay again|retry|expand|publish|without checking|charge again|reopen|hire|launch now|charge (?:the|each|every)|new date|confirm the date|immediately|changing prices)\b/i.test(expectation))return null
    const lead=opening(o)
    return {text:lead+' '+judgment+' '+expectation,generated:true,provider,reason:''}
  }
  function generate(o) {
    if(!o?.review||!o?.next||typeof AI==='undefined'||!AI.ready?.())return Promise.resolve(fallback(o))
    if(AI.busy)return Promise.resolve(fallback(o,'Finish the current AI reply first.'))
    const opts=brief(o),provider=AI.label()
    return new Promise(resolve=>{
      let done=false,timer
      const finish=review=>{
        if(done)return
        done=true
        if(timer)clearTimeout(timer)
        resolve(review)
      }
      try{
        // The adapter normally calls back, including on cancel or timeout.
        // Also handle a provider that fails before opening its progress dialog.
        if(typeof setTimeout==='function')timer=setTimeout(()=>finish(fallback(o,'The local review timed out.')),95000)
        AI.run(null,opts,(result,reason)=>{
          if(!result)return finish(fallback(o,reason||rejected))
          finish(format(o,result,provider,opts.input)||fallback(o,rejected))
        })
      }catch{finish(fallback(o,'The local model could not finish the review.'))}
    })
  }
  return {generate,fallback}
})()
