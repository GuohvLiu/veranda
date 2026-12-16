// 出口先只挂一个 webhook，发信服务定下来再换这里
export async function notify(env: Env, text: string): Promise<boolean> {
  const hook = env.ALERT_WEBHOOK;
  if (!hook) {
    console.log("[alert]", text);
    return false;
  }
  try {
    await fetch(hook, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text })
    });
    return true;
  } catch (err) {
    console.log("[alert] 没发出去", String(err));
    return false;
  }
}
