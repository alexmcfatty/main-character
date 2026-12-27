"""Turns the Mac's raw readings into how people say it. ja(tokens), zh(tokens) → [[written, Latin]]"""
import re, unicodedata
JA = {w: r for w, r in (x.split('=') for x in '''一度=ichido 一枚=ichimai 一泊=ippaku 二泊=nihaku 三泊=sanpaku 何泊=nanpaku 何時=nanji 何分=nanpun 何番線=nanbansen 二番線=nibansen 三番線=sanbansen 何名様=nanmeisama 何か=nanika 何も=nanimo 四つ=yottsu
九時=kuji 四時=yoji 七時=shichiji 十時=juuji 六時=rokuji 八時=hachiji 三時=sanji 十二時=juuniji 十分=juppun 五分=gofun 二回目=nikaime 三回=sankai 五階=gokai 一週間=isshuukan 二週間=nishuukan 三日間=mikkakan 一か月=ikkagetsu 一時間前=ichijikan+mae 電気工事士=denki+koujishi 会社員=kaishain
日本=nihon 日本語=nihongo 日本酒=nihonshu 明日=ashita 私=watashi 土曜日=doyoubi 日曜日=nichiyoubi 金曜日=kin'youbi こんにちは=konnichiwa 百円=hyaku+en 三百円=sanbyaku+en 五百円=gohyaku+en 千円=sen+en 二千円=nisen+en 三千円=sanzen+en 四千円=yonsen+en 五千円=gosen+en 一万円=ichiman+en
英語=eigo 中国語=chuugokugo フランス語=furansugo 韓国語=kankokugo 救急車=kyuukyuusha 看護師=kangoshi 料理人=ryourinin バス停=basutei 新宿駅=shinjuku+eki 渋谷駅=shibuya+eki 三人=sannin まで=made どうも=doumo どうして=doushite こうこう=koukou 餃子=gyouza 乗り遅れ=noriokure おばさん=obasan お兄さん=oniisan おばあさん=obaasan いってらっしゃい=itterasshai いってきます=ittekimasu ごちそうさま=gochisousama いらっしゃいませ=irasshaimase
お姉さん=oneesan こんばんは=konbanwa 楽しんで=tanoshinde でも=demo では=dewa なんで=nande なんだ=nanda だから=dakara それから=sorekara それで=sorede これから=korekara ところで=tokorode いつか=itsuka 思わない=omowanai 勝てない=katenai 見えない=mienai つまらない=tsumaranai かっこいい=kakkoii されました=saremashita されます=saremasu さか=saka じんましん=jinmashin
一日=ichinichi 二回=nikai 何回=nankai 一時間=ichijikan 一本=ippon 一年=ichinen 二年後=ninengo 何歳=nansai 歳=sai 十八歳=juuhassai 十九歳=juukyuusai 二十歳=hatachi 二十五歳=nijuugosai 三十歳=sanjussai 四十二歳=yonjuunisai 五匹=gohiki 四人=yonin 五人=gonin 六人=rokunin 四泊=yonhaku 月曜日=getsuyoubi 一人旅=hitoritabi
行く行く=iku+iku 新幹線=shinkansen 飛行機=hikouki 自転車=jitensha 連絡先=renrakusaki 川沿い=kawazoi 外国語=gaikokugo 日焼け止め=hiyakedome 頭痛薬=zutsuuyaku ミラー様=miraa-sama
取れたら=toretara 着いたら=tsuitara 起きたら=okitara 味噌汁=misoshiru 一枚=ichimai 一本=ippon 一杯=ippai 乳製品=nyuuseihin 見つからなかったら=mitsukaranakattara 何曜日=nan'youbi 火曜日=kayoubi 水曜日=suiyoubi 木曜日=mokuyoubi 一日中=ichinichijuu 雨=ame 開いて=aite 二十四時間=nijuuyojikan 二時間=nijikan 一時=ichiji 五時半=goji+han 八時半=hachiji+han 十一時=juuichiji 富士山=fujisan いつも=itsumo 食べられません=taberaremasen 食べられない=taberarenai 充電器=juudenki 辛い=karai わからない=wakaranai なくしちゃった=nakushichatta 自動販売機=jidouhanbaiki 何番=nanban 手=te 続けます=tsuzukemasu 続ける=tsuzukeru 連れてって=tsuretette 食べすぎて=tabesugite 話しやすい=hanashiyasui 寝ちゃいました=nechaimashita かけ直します=kakenaoshimasu'''.split())}
SPLIT = {'何が': [['何', 'nani'], ['が', 'ga']], '何を': [['何', 'nani'], ['を', 'o']], 'はいりますか': [['は', 'wa'], ['いります', 'irimasu'], ['か', 'ka']], 'はいりません': [['は', 'wa'], ['いりません', 'irimasen']], 'ではありません': [['では', 'dewa'], ['ありません', 'arimasen']]}
BACK = {'ます', 'まし', 'ませ', 'ましょう', 'ん', 'た', 'て', 'たい', 'つ', 'さま', '様', 'てる'}
def ja(t):
    s = ''.join(a for a, _ in t); cuts = {0: 0}; n = 0
    for i, (a, _) in enumerate(t): n += len(a); cuts[n] = i + 1
    o = []; p = 0; keys = sorted([*JA, *SPLIT], key=len, reverse=True)
    while p < len(s):
        k = next((k for k in keys if s.startswith(k, p) and p + len(k) in cuts), None)
        if k: o += [list(x) for x in SPLIT[k]] if k in SPLIT else [[k, JA[k].replace('+', ' ')]]; p += len(k); continue
        a, b = t[cuts[p]]
        o.append([a, {'は': 'wa', 'を': 'o', 'へ': 'e'}.get(a, b)]); p += len(a)
    r = []
    for a, b in o:
        b = unicodedata.normalize('NFC', b)
        for x, y in zip('\u0101\u012b\u016b\u0113\u014d', ('aa', 'ii', 'uu', 'ee', 'oo')): b = b.replace(x, y)
        b = b.replace("n'n", 'nn')
        q = r[-1] if r else None; kana = q and re.search(r'[぀-ヿ一-鿿]', q[0])
        if q and q[1].endswith('~tsu') and b: q[0] += a; q[1] = q[1][:-4] + ('t' if b.startswith('ch') else b[0]) + b
        elif q and q[0] in ('お', 'ご') and re.search(r'[ぁ-ヿ一-鿿]', a): q[0] += a; q[1] += b
        elif kana and a == 'さん' and q[1]: q[0] += a; q[1] += '-san'
        elif kana and q[1] and (a in BACK or a == 'で' and re.search(r'[一-鿿]ん$', q[0])): q[0] += a; q[1] += b
        else: r.append([a, b])
    return [[a, '' if re.fullmatch(r'\W+', a) else b.replace('~', '')] for a, b in r]
# Mandarin: own word list, so the light tones, 一 and 不 come out the way they're said
ZH = {}
for x in """你好=nǐ hǎo 您好=nín hǎo 谢谢=xièxie 不好意思=bù hǎoyìsi 对不起=duìbuqǐ 不客气=bú kèqi 不用=bú yòng 没关系=méi guānxi 没问题=méi wèntí 问题=wèntí 没事=méi shì 没空=méi kòng 有空=yǒu kòng 再见=zàijiàn 拜拜=báibái
什么=shénme 时候=shíhou 有时候=yǒu shíhou 到时候=dào shíhou 名字=míngzi 怎么样=zěnmeyàng 怎么=zěnme 为什么=wèishénme 多少钱=duōshao qián 多少=duōshao 多久=duōjiǔ 哪里=nǎlǐ 哪儿=nǎr 哪个=nǎge 哪国人=nǎ guó rén 这里=zhèlǐ 这儿=zhèr 那儿=nàr 这个=zhège 几点=jǐ diǎn
朋友=péngyou 女朋友=nǚpéngyou 哥哥=gēge 弟弟=dìdi 家人=jiārén 同事=tóngshì 学生=xuésheng 老师=lǎoshī 工程师=gōngchéngshī 厨师=chúshī 护士=hùshi 电工=diàngōng 司机=sījī 师傅=shīfu 服务员=fúwùyuán 小伙子=xiǎohuǒzi 本地人=běndì rén 我们=wǒmen 自己=zìjǐ
中文=Zhōngwén 英语=Yīngyǔ 日语=Rìyǔ 法语=Fǎyǔ 西班牙语=Xībānyáyǔ 语言=yǔyán 中国=Zhōngguó 澳大利亚=Àodàlìyà 国家=guójiā 悉尼=Xīní 上海=Shànghǎi 北京=Běijīng 西安=Xī'ān 成都=Chéngdū 小雨=Xiǎoyǔ 汤姆=Tāngmǔ
旅游=lǚyóu 旅行=lǚxíng 工作=gōngzuò 高兴=gāoxìng 认识=rènshi 喜欢=xǐhuan 觉得=juéde 知道=zhīdào 可以=kěyǐ 需要=xūyào 帮忙=bāngmáng 帮帮=bāngbang 看看=kànkan 看见=kànjiàn 看到=kàndào 听不懂=tīng bu dǒng 听懂=tīngdǒng 明白=míngbai 担心=dānxīn 着急=zháojí 随便=suíbiàn 发生=fāshēng 迟到=chídào 掉进=diàojìn 迷路=mílù 休息=xiūxi 睡觉=shuìjiào 生病=shēngbìng 舒服=shūfu 过敏=guòmǐn 预订=yùdìng 寄存=jìcún 支付=zhīfù 欢迎=huānyíng 感谢=gǎnxiè 稍等=shāo děng 小心=xiǎoxīn 过来=guòlái 上车=shàngchē 开车=kāichē 坐车=zuò chē 走路=zǒulù 救护车=jiùhùchē 买单=mǎidān 结账=jiézhàng 干杯=gānbēi
饺子=jiǎozi 面条=miàntiáo 米饭=mǐfàn 炒饭=chǎofàn 鸡肉=jīròu 牛肉=niúròu 青菜=qīngcài 啤酒=píjiǔ 咖啡=kāfēi 咖啡馆=kāfēiguǎn 果汁=guǒzhī 热水=rè shuǐ 菜单=càidān 早餐=zǎocān 月饼=yuèbing 水果=shuǐguǒ 花生=huāshēng 火锅=huǒguō 餐厅=cāntīng 好吃=hǎochī 微辣=wēi là
星期天=xīngqītiān 星期=xīngqī 今天=jīntiān 明天=míngtiān 昨天=zuótiān 晚上=wǎnshang 今晚=jīnwǎn 早上=zǎoshang 上午=shàngwǔ 下午=xiàwǔ 周末=zhōumò 小时=xiǎoshí 分钟=fēnzhōng 以前=yǐqián 然后=ránhòu 马上=mǎshàng 常常=chángcháng 第一=dì-yī 第二=dì-èr 下次=xià cì
市中心=shì zhōngxīn 海边=hǎibiān 乡下=xiāngxia 地铁站=dìtiě zhàn 地铁=dìtiě 火车站=huǒchē zhàn 火车=huǒchē 出租车=chūzūchē 机场=jīchǎng 厕所=cèsuǒ 酒店=jiǔdiàn 超市=chāoshì 医院=yīyuàn 银行=yínháng 公园=gōngyuán 出口=chūkǒu 学校=xuéxiào 门口=ménkǒu 左边=zuǒbian 右边=yòubian 旁边=pángbiān 对面=duìmiàn 前面=qiánmiàn 后面=hòumiàn 附近=fùjìn 一直=yìzhí 路上=lùshang
漂亮=piàoliang 有意思=yǒu yìsi 热闹=rènao 安静=ānjìng 便宜=piányi 开心=kāixīn 无聊=wúliáo 糟糕=zāogāo 重要=zhòngyào 辛苦=xīnkǔ 质量=zhìliàng 真的=zhēn de 非常=fēicháng 不错=búcuò 但是=dànshì 只是=zhǐshì 还是=háishi 别的=bié de 不见不散=bújiàn-búsàn 一路平安=yílù-píng'ān
房间=fángjiān 房卡=fángkǎ 毛巾=máojīn 枕头=zhěntou 毯子=tǎnzi 空调=kōngtiáo 电视=diànshì 淋浴=línyù 无线网=wúxiànwǎng 密码=mìmǎ 行李=xíngli 护照=hùzhào 手机=shǒujī 钱包=qiánbāo 钥匙=yàoshi 衣服=yīfu 帽子=màozi 东西=dōngxi 现金=xiànjīn 微信=Wēixìn 颜色=yánsè 黑色=hēisè 红色=hóngsè 蓝色=lánsè 白色=báisè
爱好=àihào 篮球=lánqiú 足球=zúqiú 运动=yùndòng 电影=diànyǐng 音乐=yīnyuè 做饭=zuòfàn 吃饭=chīfàn 游泳=yóuyǒng 跑步=pǎobù 健身=jiànshēn 爬山=páshān 唱歌=chànggē 逛街=guàngjiē 肚子=dùzi 嗓子=sǎngzi 阿姨=āyí 哈哈=hāhā 哎呀=āiyā 一共=yígòng 一起=yìqǐ 一点儿=yìdiǎnr 一点=yìdiǎn 一下=yíxià 有点=yǒudiǎn
小美=Xiǎoměi 小林=Xiǎolín 阿杰=Ājié 老张=Lǎo Zhāng 小河=Xiǎohé 重庆=Chóngqìng 青岛=Qīngdǎo 峨眉山=Éméi Shān 澳洲=Àozhōu 桂林=Guìlín 云南=Yúnnán 黄山=Huáng Shān 香港=Xiānggǎng 长城=Chángchéng 照片=zhàopiàn 爸爸=bàba 妈妈=māma 爷爷=yéye 奶奶=nǎinai 姐姐=jiějie 妹妹=mèimei 室友=shìyǒu 兄弟=xiōngdì 姐妹=jiěmèi 独生子=dúshēngzǐ 独生女=dúshēngnǚ 孩子=háizi 他们=tāmen 你们=nǐmen 我们家=wǒmen jiā 老大=lǎodà 关系=guānxi 多大=duō dà 今年=jīnnián 幽默=yōumò 聪明=cōngming 热情=rèqíng 害羞=hàixiū 可爱=kě'ài 看起来=kàn qǐlái 听起来=tīng qǐlái 差不多=chàbuduō 想家=xiǎngjiā 一只=yì+zhī 这只=zhè+zhī 猫=māo 外套=wàitào 衬衫=chènshān 毛衣=máoyī 裤子=kùzi 裙子=qúnzi 运动鞋=yùndòngxié 袜子=wàzi 小号=xiǎohào 中号=zhōnghào 大号=dàhào 特大号=tèdàhào 绿色=lǜsè 灰色=huīsè 有点儿=yǒudiǎnr 大一点=dà+yìdiǎn 小一点=xiǎo+yìdiǎn 试衣间=shìyījiān 试试=shìshi 试穿=shìchuān 适合=shìhé 合适=héshì 正好=zhènghǎo 打折=dǎzhé 打八折=dǎ+bā+zhé 折扣=zhékòu 想想=xiǎngxiang 考虑=kǎolǜ 大小=dàxiǎo 这边=zhèbiān 那边=nàbian 感冒药=gǎnmào+yào 感冒=gǎnmào 发烧=fāshāo 拉肚子=lā+dùzi 咳嗽=késou 头晕=tóuyūn 止疼药=zhǐténgyào 过敏药=guòmǐn+yào 创可贴=chuāngkětiē 口罩=kǒuzhào 防晒霜=fángshàishuāng 青霉素=qīngméisù 饭前=fàn+qián 饭后=fàn+hòu 睡前=shuì+qián 医生=yīshēng 前天=qiántiān 开始=kāishǐ 好好=hǎohǎo 知道了=zhīdào+le 位子=wèizi 订位=dìng+wèi 贵姓=guìxìng 信号=xìnhào 听不清楚=tīng+bu+qīngchu 听不清=tīng+bu+qīng 清楚=qīngchu 一会儿=yíhuìr 打电话=dǎ+diànhuà 电话=diànhuà 打错=dǎcuò 老板=lǎobǎn 时间=shíjiān 取消=qǔxiāo 中午=zhōngwǔ 现在=xiànzài 好玩=hǎowán 特别=tèbié 后来=hòulái 突然=tūrán 猴子=hóuzi 拿走=názǒu 赶上=gǎnshàng 没赶上=méi+gǎnshàng 错过=cuòguò 没办法=méi+bànfǎ 办法=bànfǎ 可惜=kěxī 上个月=shàng+ge+yuè 去年=qùnián 夏天=xiàtiān 飞机=fēijī 高铁=gāotiě 大巴=dàbā 下雨=xià+yǔ 没电=méi+diàn 因为=yīnwèi 所以=suǒyǐ 哪些=nǎxiē 地方=dìfang 午饭=wǔfàn 上次=shàng+cì 坐错=zuò+cuò 哈哈哈=hāhāhā 还没=hái+méi 湖边=hú+biān 走走=zǒuzou 其实=qíshí 刚才=gāngcái 紧张=jǐnzhāng 好看=hǎokàn 聊天=liáotiān 什么样=shénmeyàng 好友=hǎoyǒu 请客=qǐngkè 告诉=gàosu 到家=dào+jiā 一声=yì+shēng 冰淇淋=bīngqílín 日落=rìluò 夜市=yèshì 笑容=xiàoróng 眼睛=yǎnjing 声音=shēngyīn 发型=fàxíng 温柔=wēnróu 善良=shànliáng 有趣=yǒuqù 真诚=zhēnchéng 自信=zìxìn 激动=jīdòng 主意=zhǔyi 一样=yíyàng 我得=wǒ+děi 回家=huí+jiā 城市=chéngshì 更=gèng 生活=shēnghuó 比较=bǐjiào 同意=tóngyì 压力=yālì 道理=dàoli 情况=qíngkuàng 早起=zǎoqǐ 在家=zài+jiā 外语=wàiyǔ 有用=yǒuyòng 身体=shēntǐ 方便=fāngbiàn 友好=yǒuhǎo 年轻人=niánqīngrén 不一定=bù+yídìng 一定=yídìng 已经=yǐjīng 经常=jīngcháng 最近=zuìjìn 晚一点=wǎn+yìdiǎn 慢一点=màn+yìdiǎn 打算=dǎsuàn 准备=zhǔnbèi 希望=xīwàng 继续=jìxù 计划=jìhuà 回国=huíguó 回去=huíqù 回来=huílái 以后=yǐhòu 明年=míngnián 如果=rúguǒ 要是=yàoshi 保持=bǎochí 联系=liánxì 祝你=zhù+nǐ 好运=hǎoyùn 搬家=bānjiā 存钱=cúnqián 公司=gōngsī 下个月=xià+ge+yuè 熊猫=xióngmāo 功夫=gōngfu 更多=gèng+duō 机会=jīhuì 有钱=yǒu+qián 当然=dāngrán 加油=jiāyóu 加班=jiābān 出发=chūfā 扫码=sǎomǎ 多喝=duō+hē 多吃=duō+chī 怎么说=zěnme+shuō 这么=zhème 订位子=dìng+wèizi 你好友=nǐ+hǎoyǒu 好不好玩=hǎo+bu+hǎowán""".replace('\n', ' ').split(' '):
    if '=' in x: k, v = x.split('='); ZH[k] = v.replace('+', ' ')
    else: ZH[k] += ' ' + x
ZH.update(x.split('=') for x in """附近=fùjìn 厕所=cèsuǒ 商场=shāngchǎng 开门=kāimén 关门=guānmén 晚上=wǎnshang 太好了=tài+hǎo+le 需要=xūyào 不用=bú+yòng 慢走=mànzǒu 洗手间=xǐshǒujiān 帮帮=bāngbang 帮忙=bāngmáng 帮助=bāngzhù 没事=méishì 没事儿=méishìr 不用谢=bú+yòng+xiè 充电器=chōngdiànqì 地图=dìtú 超市=chāoshì 银行=yínháng 药店=yàodiàn 便利店=biànlìdiàn 免费=miǎnfèi 免费的=miǎnfèi+de 新的=xīn+de 你的=nǐ+de 热的=rè+de 冰的=bīng+de 包子=bāozi 别客气=bié+kèqi 非常=fēicháng 感谢=gǎnxiè
冲浪=chōnglàng 冲浪课=chōnglàng+kè 上课=shàngkè 星期几=xīngqī+jǐ 早上=zǎoshang 小时=xiǎoshí 什么时候=shénme+shíhou 不行=bù+xíng 号码=hàomǎ 手机号=shǒujīhào 电话号码=diànhuà+hàomǎ 下午=xiàwǔ 哪天=nǎ+tiān 方便=fāngbiàn 还是=háishi 当然=dāngrán 可以=kěyǐ 对了=duì+le 糟糕=zāogāo 迟到=chídào 回头见=huítóu+jiàn 房间=fángjiān 以前=yǐqián 以后=yǐhòu 每天=měi+tiān 起床=qǐchuáng 上班=shàngbān 下班=xiàbān 然后=ránhòu 咖啡=kāfēi 晚饭=wǎnfàn 早饭=zǎofàn 睡觉=shuìjiào 平时=píngshí 从来=cónglái 已经=yǐjīng 晚安=wǎn'ān 洗澡=xǐzǎo 遛狗=liù+gǒu 休息=xiūxi 休息一下=xiūxi+yíxià 买菜=mǎi+cài 家人=jiārén 常常=chángcháng 有时候=yǒu+shíhou 很少=hěn+shǎo 看书=kàn+shū 不错=búcuò 不太=bú+tài 一样=yíyàng 左右=zuǒyòu 不了=bù+le 没什么=méi+shénme 干什么=gàn+shénme 澳大利亚人=Àodàlìyà+rén 为什么=wèishénme 这么=zhème 睡得=shuì+de 起得=qǐ+de
牛肉=niúròu 羊肉=yángròu 豆腐=dòufu 青菜=qīngcài 面条=miàntiáo 火锅=huǒguō 猪肉=zhūròu 海鲜=hǎixiān 花生=huāshēng 鸡蛋=jīdàn 牛奶=niúnǎi 辣的=là+de 筷子=kuàizi 碗=wǎn 杯子=bēizi 勺子=sháozi 菜单=càidān 餐巾纸=cānjīnzhǐ 好吃=hǎochī 微辣=wēi+là 喜欢=xǐhuan 推荐=tuījiàn 吃饱=chībǎo 干杯=gānbēi 请客=qǐngkè 买单=mǎidān 主意=zhǔyi 好主意=hǎo+zhǔyi 什么都=shénme+dōu
最近=zuìjìn 怎么样=zěnmeyàng 怎么了=zěnme+le 还行=hái+xíng 就是=jiùshì 累死=lèi+sǐ 昨天=zuótiān 朋友=péngyou 真的=zhēn+de 真的假的=zhēn+de+jiǎ+de 好玩儿=hǎowánr 还可以=hái+kěyǐ 没关系=méi+guānxi 随便=suíbiàn 都行=dōu+xíng 不知道=bù+zhīdào 知道=zhīdào 加油=jiāyóu 高兴=gāoxìng 搞笑=gǎoxiào 奇怪=qíguài 恶心=ěxin 工作=gōngzuò 学习=xuéxí 身体=shēntǐ 家里=jiāli 生意=shēngyi 喝酒=hējiǔ 打球=dǎqiú 看见=kànjiàn 明星=míngxīng 不会吧=bú+huì+ba 天啊=tiān+a 不骗你=bú+piàn+nǐ 这首歌=zhè+shǒu+gē 好听=hǎotīng 挺好=tǐng+hǎo 觉得=juéde 出去=chūqù 我们=wǒmen 够朋友=gòu+péngyou 听你的=tīng+nǐ+de 叫我=jiào+wǒ
天气=tiānqì 今天=jīntiān 明天=míngtiān 带上=dàishang 上面=shàngmiàn 风=fēng 长城=Chángchéng 这儿=zhèr 坐车=zuò+chē 太美了=tài+měi+le 北京=Běijīng 中国=Zhōngguó 漂亮=piàoliang 这里=zhèlǐ 拍张照=pāi+zhāng+zhào 晴天=qíngtiān 阴天=yīntiān 下雪=xià+xuě 暖和=nuǎnhuo 凉快=liángkuai 雨伞=yǔsǎn 瀑布=pùbù 大熊猫=dàxióngmāo 忘了=wàng+le 出发=chūfā 腿=tuǐ 眼睛=yǎnjing 哥哥=gēge 女朋友=nǚpéngyou 很早=hěn+zǎo 十一点=shíyī+diǎn 一三八=yāo+sān+bā 一三=yāo+sān 零四一二=líng+sì+yāo+èr 一楼=yī+lóu 点儿=diǎnr 吃过了=chī+guo+le 奶制品=nǎizhìpǐn 奶茶=nǎichá 桌子=zhuōzi 名片=míngpiàn 大衣=dàyī T恤=T+xù 苹果=píngguǒ 老虎=lǎohǔ 熊猫=xióngmāo 词典=cídiǎn 杂志=zázhì 小说=xiǎoshuō 日记=rìjì 漫画=mànhuà 吃过=chī+guo 看过=kàn+guo 一只=yì+zhī 不时=bùshí 一次=yí+cì 不回=bù+huí 一天=yì+tiān 说=shuō 差不多=chàbuduō 冰=bīng""".replace('\n',' ').split())
ZH={k:v.replace('+',' ') for k,v in ZH.items()}
C1 = dict(x.split('=') for x in """我=wǒ 你=nǐ 您=nín 谁=shéi 人=rén 家=jiā 叫=jiào 是=shì 很=hěn 好=hǎo 呢=ne 吗=ma 吧=ba 啊=a 呀=ya 了=le 的=de 得=de 来=lái 去=qù 和=hé 跟=gēn 也=yě 都=dōu 太=tài 在=zài 有=yǒu 没=méi 要=yào 想=xiǎng 会=huì 能=néng 请=qǐng 问=wèn 说=shuō 听=tīng 看=kàn 学=xué 做=zuò 买=mǎi 给=gěi 用=yòng 付=fù 扫=sǎo 住=zhù 待=dāi 走=zǒu 坐=zuò 停=tíng 开=kāi 到=dào 见=jiàn 吃=chī 喝=hē 打=dǎ 踢=tī 找=zhǎo 帮=bāng 换=huàn 订=dìng 丢=diū 坏=huài 写=xiě 等=děng 别=bié 过=guò 从=cóng 自=zì 正=zhèng 离=lí 对=duì 向=xiàng 往=wǎng 再=zài 还=hái 又=yòu 只=zhǐ 什=shén 真=zhēn 那=nà 这=zhè 哪=nǎ 几=jǐ 个=ge 位=wèi 份=fèn 碗=wǎn 瓶=píng 杯=bēi 条=tiáo 张=zhāng 本=běn 件=jiàn 双=shuāng 顶=dǐng 把=bǎ 班=bān 遍=biàn 次=cì 天=tiān 月=yuè 点=diǎn 半=bàn 块=kuài
零=líng 一=yī 二=èr 三=sān 四=sì 五=wǔ 六=liù 七=qī 八=bā 九=jiǔ 十=shí 百=bǎi 两=liǎng 慢=màn 晚=wǎn 大=dà 贵=guì 热=rè 冷=lěng 累=lèi 忙=máng 远=yuǎn 甜=tián 辣=là 行=xíng 常=cháng 疼=téng 痛=tòng 头=tóu 背=bèi 脚=jiǎo 牙=yá 包=bāo 票=piào 灯=dēng 车=chē 书=shū 鞋=xié 伞=sǎn 水=shuǐ 茶=chá 汤=tāng 酒=jiǔ 左=zuǒ 右=yòu 转=zhuǎn 上=shàng 下=xià 每=měi 里=li 海=hǎi 事=shì 国=guó 哇=wā 哦=ò 喂=wéi 嗯=ǹg 不=bù 谢=xiè
妈=mā 麻=má 马=mǎ 骂=mà 卖=mài 爸=bà 西=xī 鸡=jī 女=nǚ 努=nǔ 绿=lǜ 路=lù 鱼=yú 站=zhàn
他=tā 她=tā 它=tā 姓=xìng 穿=chuān 长=cháng 短=duǎn 小=xiǎo 紧=jǐn 高=gāo 比=bǐ 最=zuì 岁=suì 多=duō 药=yào 船=chuán 饿=è 难=nán 快=kuài 吵=chǎo 哭=kū 钱=qián 试=shì 改=gǎi 错=cuò 玩=wán 刚=gāng 才=cái 反=fǎn 惨=cǎn 睡=shuì 加=jiā 趟=tàng 就=jiù 逛=guàng 爬=pá 前=qián 后=hòu 边=biān 拿=ná 久=jiǔ 新=xīn 更=gèng 死=sǐ 猫=māo 笑=xiào 年=nián 号=hào 们=men 饭=fàn 腿=tuǐ 纸=zhǐ 卡=kǎ 街=jiē 鸟=niǎo 羊=yáng 店=diàn 早=zǎo 少=shǎo 渴=kě 困=kùn 课=kè 楼=lóu 美=měi 牛=niú 酷=kù 咸=xián 烫=tàng 酸=suān 虾=xiā 山=shān 湖=hú 河=hé 雨=yǔ 雪=xuě 带=dài 忘=wàng 菜=cài 手=shǒu 歌=gē 首=shǒu 够=gòu 嗨=hāi 哎=āi 嘛=ma 回=huí 时=shí 先=xiān 饱=bǎo 肉=ròu 生=shēng 儿=r 照=zhào 拍=pāi 干=gān 冰=bīng 挺=tǐng 洗=xǐ 起=qǐ 出=chū 狗=gǒu 场=chǎng 风=fēng 假=jiǎ 骗=piàn 关=guān 电=diàn 子=zi 床=chuáng 门=mén""".split())
FOURTH = re.compile('[àèìòùǜ]'); MISS = set()
def zh(t):
    s = ''.join(a for a, _ in t); o = []; p = 0
    while p < len(s):
        k = next((s[p:p + n] for n in (5, 4, 3, 2) if s[p:p + n] in ZH and len(s[p:p + n]) == n), None)
        if k: o.append([k, ZH[k]]); p += len(k); continue
        c = s[p]; p += 1
        if re.match('[A-Za-z0-9 ]', c):
            if o and re.fullmatch('[A-Za-z0-9 ]+', o[-1][0]): o[-1][0] += c; o[-1][1] += c
            else: o.append([c, c])
            continue
        if re.match(r'[一-鿿]', c) and c not in C1: MISS.add(c)
        o.append([c, C1.get(c, '')])
    for i, (a, b) in enumerate(o):
        nx = o[i + 1] if i + 1 < len(o) else None; first = nx and re.split('[ -]', nx[1])[0]; pv = o[i - 1][0] if i else ''
        syl = first and re.match(r'[^aeiouāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]*[iuüīíǐìūúǔùǘǚǜ]?[aeoāáǎàēéěèōóǒòiuǚǜ]*', first); four = syl and bool(FOURTH.search(syl.group(0)))
        if a == '一' and nx and nx[1]: b = 'yí' if four or nx[0] == '个' else 'yì'
        if a == '不' and nx and nx[1]: b = 'bú' if four else 'bù'
        if a == '不' and pv and nx and pv == nx[0]: b = 'bu'
        if a == '过' and pv == '去': b = 'guo'
        if a == '上' and pv in ('出租车', '地铁', '票', '照片'): b = 'shang'
        if a in '啊哦' and nx and (not i or not re.search('[一-鿿]', pv)): b = {'啊': {'？': 'á', '！': 'ā'}.get(nx[0], 'à'), '哦': 'ó' if nx[0] == '？' else 'ò'}[a]
        o[i] = [a, b]
    return o
