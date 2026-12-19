(() => {
  // Show on entry and reload, without interrupting navigation between guides.
  const navigation = performance.getEntriesByType('navigation')[0];
  if (navigation?.type === 'navigate' && document.referrer.startsWith(location.origin + '/')) return;

  const notice = document.createElement('dialog');
  notice.className = 'seller-notice';
  notice.setAttribute('aria-labelledby', 'seller-title');
  notice.innerHTML = `
    <h2 tabindex="-1" autofocus id="seller-title">售前售后请直接联系卖家</h2>
    <p>购买成品、套件或代刷服务前，请直接向卖家咨询。购买后如需安装调试、故障处理或退换货，<strong>请联系原卖家，不要联系我（桃子）。</strong></p>
    <p>我开发这款工具是为了满足自己的 DIY 需求。近期频繁的售前售后咨询已影响到我的正常生活。请各位商家自行承担售前和售后工作，不要再引导客户来找我。</p>
    <p>本项目已采用<a href="./license.txt" target="_blank" rel="noopener noreferrer">《非商业使用许可协议》</a>，未经书面授权，禁止商用。</p>
    <form method="dialog"><button>我已了解，继续访问</button></form>`;
  document.body.append(notice);
  notice.showModal();
})();
