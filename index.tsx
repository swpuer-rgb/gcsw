
import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleGenAI, Type } from "@google/genai";

// --- Types ---
interface Poem {
  type: string; // "Shi" or "Ci"
  title: string;
  dynasty: string;
  author: string;
  content: string;
  translation: string;
}

interface FontOption {
  id: string;
  name: string;
  className: string;
}

type ApiProvider = 'gemini' | 'deepseek' | 'custom';

// --- Constants ---
const FONT_OPTIONS: FontOption[] = [
  { id: 'song', name: '标准宋体', className: 'font-serif' },
  { id: 'calligraphy', name: '古风楷体', className: 'font-calligraphy' },
  { id: 'handwriting', name: '行书手札', className: 'font-handwriting' },
  { id: 'artistic', name: '龙藏流韵', className: 'font-artistic' },
];

const LOCAL_POEMS: Poem[] = [
  // --- Elementary / Primary School Essentials ---
  {
    type: "Shi",
    title: "咏柳",
    dynasty: "唐",
    author: "贺知章",
    content: "碧玉妆成一树高，万条垂下绿丝绦。\n不知细叶谁裁出，二月春风似剪刀。",
    translation: "高高的柳树长满了翠绿的新叶，轻柔的柳枝垂下来，就像万条轻轻飘动的绿色丝带。这细细的嫩叶是谁的巧手裁剪出来的呢？原来是那二月里温暖的春风，它就像一把灵巧的剪刀。"
  },
  {
    type: "Shi",
    title: "村居",
    dynasty: "清",
    author: "高鼎",
    content: "草长莺飞二月天，拂堤杨柳醉春烟。\n儿童散学归来早，忙趁东风放纸鸢。",
    translation: "农历二月，青草渐渐发芽生长，黄莺飞来飞去，轻拂堤岸的杨柳陶醉在春天的雾气中。村里的孩子们早早就放学回家了，他们趁着春风劲吹的时机，把风筝放上蓝天。"
  },
  {
    type: "Shi",
    title: "所见",
    dynasty: "清",
    author: "袁枚",
    content: "牧童骑黄牛，歌声振林樾。\n意欲捕鸣蝉，忽然闭口立。",
    translation: "牧童骑在黄牛背上，嘹亮的歌声在树林里回荡。忽然想要捕捉树上鸣叫的知了，他就马上停止唱歌，一声不响地站立在树旁。"
  },
  {
    type: "Shi",
    title: "小池",
    dynasty: "宋",
    author: "杨万里",
    content: "泉眼无声惜细流，树阴照水爱晴柔。\n小荷才露尖尖角，早有蜻蜓立上头。",
    translation: "泉眼悄然无声是因舍不得细细的水流，树荫倒映水面是喜爱晴天和风的轻柔。娇嫩的小荷叶刚从水面露出尖尖的角，早有一只调皮的小蜻蜓立在它的上头。"
  },
  {
    type: "Shi",
    title: "赠汪伦",
    dynasty: "唐",
    author: "李白",
    content: "李白乘舟将欲行，忽闻岸上踏歌声。\n桃花潭水深千尺，不及汪伦送我情。",
    translation: "李白坐上小船刚刚要离开，忽然听到岸上传来告别的歌声。即使桃花潭水有一千尺那么深，也不及汪伦送别我的一片情深。"
  },
  {
    type: "Shi",
    title: "静夜思",
    dynasty: "唐",
    author: "李白",
    content: "床前明月光，疑是地上霜。\n举头望明月，低头思故乡。",
    translation: "明亮的月光洒在床前的窗户纸上，好像地上泛起了一层霜。我禁不住抬起头来，看那天窗外空中的一轮明月，不由得低头沉思，想起远方的家乡。"
  },
  {
    type: "Shi",
    title: "古朗月行",
    dynasty: "唐",
    author: "李白",
    content: "小时不识月，呼作白玉盘。\n又疑瑶台镜，飞在青云端。",
    translation: "小时候不认识月亮，把明月叫作白玉盘。又怀疑是瑶台仙镜，飞在夜空青云之上。"
  },
  {
    type: "Shi",
    title: "望天门山",
    dynasty: "唐",
    author: "李白",
    content: "天门中断楚江开，碧水东流至此回。\n两岸青山相对出，孤帆一片日边来。",
    translation: "天门山被长江从中间冲开，碧绿的江水向东流到这里回旋。两岸的青山相互对峙，一只小船从太阳升起的地方驶来。"
  },
  {
    type: "Shi",
    title: "早发白帝城",
    dynasty: "唐",
    author: "李白",
    content: "朝辞白帝彩云间，千里江陵一日还。\n两岸猿声啼不住，轻舟已过万重山。",
    translation: "清晨，朝霞满天，我就要踏上归程。从江陵到白帝城，一日就可到达。两岸猿声，还在耳边不停地啼叫。不知不觉，轻舟已穿过万重青山。"
  },
  {
    type: "Shi",
    title: "独坐敬亭山",
    dynasty: "唐",
    author: "李白",
    content: "众鸟高飞尽，孤云独去闲。\n相看两不厌，只有敬亭山。",
    translation: "群鸟高飞无影无踪，孤云独去自在悠闲。我看敬亭山，敬亭山看我，相看不厌，只有这座敬亭山了。"
  },
  {
    type: "Shi",
    title: "黄鹤楼",
    dynasty: "唐",
    author: "崔颢",
    content: "昔人已乘黄鹤去，此地空余黄鹤楼。\n黄鹤一去不复返，白云千载空悠悠。\n晴川历历汉阳树，芳草萋萋鹦鹉洲。\n日暮乡关何处是？烟波江上使人愁。",
    translation: "过去的仙人已经驾着黄鹤飞走了，这里只留下一座空荡荡的黄鹤楼。黄鹤一去再也没有回来，千百年来只有白云悠悠漂浮在空中。阳光照耀下的汉阳树木清晰可见，鹦鹉洲上芳草长的茂盛稠密。时至黄昏不知何处是我家乡？看江面烟波渺渺更使人烦愁。"
  },
  {
    type: "Shi",
    title: "春晓",
    dynasty: "唐",
    author: "孟浩然",
    content: "春眠不觉晓，处处闻啼鸟。\n夜来风雨声，花落知多少。",
    translation: "春夜酣睡天亮了也不知道，醒来只听到到处有鸟儿啼叫。想起昨夜里风吹雨打的声音，不知道花儿被吹落了多少。"
  },
  {
    type: "Shi",
    title: "宿建德江",
    dynasty: "唐",
    author: "孟浩然",
    content: "移舟泊烟渚，日暮客愁新。\n野旷天低树，江清月近人。",
    translation: "把小船停靠在烟雾迷蒙的小洲，日暮时分新愁又涌上客子心头。旷野无边无际远天比树还低沉，江水清清明月来和人相亲。"
  },
  {
    type: "Shi",
    title: "登鹳雀楼",
    dynasty: "唐",
    author: "王之涣",
    content: "白日依山尽，黄河入海流。\n欲穷千里目，更上一层楼。",
    translation: "夕阳依傍着西山慢慢落下，滔滔黄河朝着东海汹涌奔流。若想把千里的风光景物看够，那就要登上更高的一层城楼。"
  },
  {
    type: "Shi",
    title: "凉州词",
    dynasty: "唐",
    author: "王之涣",
    content: "黄河远上白云间，一片孤城万仞山。\n羌笛何须怨杨柳，春风不度玉门关。",
    translation: "黄河远远流淌好像伴着白云，一座孤城矗立在万仞高山之间。羌笛何必要吹出哀怨的《折杨柳》曲呢？春风从来都吹不到这荒凉的玉门关。"
  },
  {
    type: "Shi",
    title: "望庐山瀑布",
    dynasty: "唐",
    author: "李白",
    content: "日照香炉生紫烟，遥看瀑布挂前川。\n飞流直下三千尺，疑是银河落九天。",
    translation: "太阳照耀香炉峰生出袅袅紫烟，远远望去瀑布像长河悬挂山前。仿佛三千尺水流飞奔直下，莫不是银河从九天垂落山崖间。"
  },
  {
    type: "Shi",
    title: "绝句",
    dynasty: "唐",
    author: "杜甫",
    content: "两个黄鹂鸣翠柳，一行白鹭上青天。\n窗含西岭千秋雪，门泊东吴万里船。",
    translation: "两只黄鹂在翠绿的柳树间鸣叫，一行白鹭飞上了湛蓝的高空。窗户中蕴含着西岭千年的积雪，门前停泊着往来东吴的万里船只。"
  },
  {
    type: "Shi",
    title: "江畔独步寻花",
    dynasty: "唐",
    author: "杜甫",
    content: "黄四娘家花满蹊，千朵万朵压枝低。\n留连戏蝶时时舞，自在娇莺恰恰啼。",
    translation: "黄四娘家的小路上开满了鲜花，千朵万朵把枝条都压得低垂了。蝴蝶在花丛中流连忘返，时不时地翩翩起舞，自由自在的黄莺在树上娇脆地鸣叫。"
  },
  {
    type: "Shi",
    title: "春夜喜雨",
    dynasty: "唐",
    author: "杜甫",
    content: "好雨知时节，当春乃发生。\n随风潜入夜，润物细无声。\n野径云俱黑，江船火独明。\n晓看红湿处，花重锦官城。",
    translation: "好雨似乎会挑选时辰，在春天植物萌发生长时降临。伴随春风在夜里悄悄落下，无声地滋润着万物。田野小路笼罩在乌云中，只有江边渔船的灯火闪亮。天亮后看那被雨水滋润的花丛，成都城已是花团锦簇。"
  },
  {
    type: "Shi",
    title: "春望",
    dynasty: "唐",
    author: "杜甫",
    content: "国破山河在，城春草木深。\n感时花溅泪，恨别鸟惊心。\n烽火连三月，家书抵万金。\n白头搔更短，浑欲不胜簪。",
    translation: "国家支离破碎，只有山河依旧；长安城春日满目凄凉，到处草木荒深。感伤国事，不禁涕泪四溅，鸟鸣惊心，徒增离愁别恨。连绵的战火已经延续了半年多，家书难得，一封抵得上万两黄金。愁绪缠绕，白发愈搔愈短，简直插不上发簪。"
  },
  {
    type: "Shi",
    title: "江雪",
    dynasty: "唐",
    author: "柳宗元",
    content: "千山鸟飞绝，万径人踪灭。\n孤舟蓑笠翁，独钓寒江雪。",
    translation: "所有的山上，飞鸟的身影已经绝迹，所有的小路，人的踪迹也没有了。江面孤舟上，一位披戴着蓑笠的老翁，独自在大雪覆盖的寒冷江面上垂钓。"
  },
  {
    type: "Shi",
    title: "游子吟",
    dynasty: "唐",
    author: "孟郊",
    content: "慈母手中线，游子身上衣。\n临行密密缝，意恐迟迟归。\n谁言寸草心，报得三春晖。",
    translation: "慈母用手中的针线，为远行的儿子赶制身上的衣衫。临行前一针针密密地缝缀，怕的是儿子回来得晚衣服破损。有谁敢说，子女像小草那样微弱的孝心，能够报答得了像春晖普泽的慈母恩情呢？"
  },
  {
    type: "Shi",
    title: "相思",
    dynasty: "唐",
    author: "王维",
    content: "红豆生南国，春来发几枝。\n愿君多采撷，此物最相思。",
    translation: "红豆生长在南方，春天来的时候它会发芽生长。希望你多采摘一些，因为这东西最能引起人们的思念之情。"
  },
  {
    type: "Shi",
    title: "鹿柴",
    dynasty: "唐",
    author: "王维",
    content: "空山不见人，但闻人语响。\n返景入深林，复照青苔上。",
    translation: "山中空旷寂静看不见人，只听得说话的人语声响。夕阳的金光射入深林中，青苔上映着昏黄的微光。"
  },
  {
    type: "Shi",
    title: "九月九日忆山东兄弟",
    dynasty: "唐",
    author: "王维",
    content: "独在异乡为异客，每逢佳节倍思亲。\n遥知兄弟登高处，遍插茱萸少一人。",
    translation: "独自在异乡做异乡的客人，每逢佳节就加倍思念亲人。遥想兄弟们今天登高的地方，遍插茱萸时，只少了我一个人。"
  },
  {
    type: "Shi",
    title: "送元二使安西",
    dynasty: "唐",
    author: "王维",
    content: "渭城朝雨浥轻尘，客舍青青柳色新。\n劝君更尽一杯酒，西出阳关无故人。",
    translation: "清晨的细雨打湿了渭城的浮尘，青砖绿瓦的旅舍和周围的柳树都显得格外清新。请你再饮下这杯离别的酒吧！因为你出了阳关之后，就再也见不到老朋友了。"
  },
  {
    type: "Shi",
    title: "山居秋暝",
    dynasty: "唐",
    author: "王维",
    content: "空山新雨后，天气晚来秋。\n明月松间照，清泉石上流。\n竹喧归浣女，莲动下渔舟。\n随意春芳歇，王孙自可留。",
    translation: "空旷的群山沐浴了一场新雨，夜晚降临使人感到已是初秋。皎皎明月从松隙间洒下清光，清清泉水在山石上淙淙流动。竹林喧响知是洗衣姑娘归来，莲叶轻摇想是上游荡下轻舟。春日的芳菲不妨任随它消歇，秋天的山中王孙自可以久留。"
  },
  {
    type: "Shi",
    title: "咏鹅",
    dynasty: "唐",
    author: "骆宾王",
    content: "鹅鹅鹅，曲项向天歌。\n白毛浮绿水，红掌拨清波。",
    translation: "鹅呀鹅，弯曲着脖子向天歌唱。洁白的羽毛漂浮在碧绿的水面上，红红的脚掌拨动着清清的水波。"
  },
  {
    type: "Shi",
    title: "悯农",
    dynasty: "唐",
    author: "李绅",
    content: "锄禾日当午，汗滴禾下土。\n谁知盘中餐，粒粒皆辛苦。",
    translation: "农民在正午烈日的暴晒下锄禾，汗水从身上滴在禾苗生长的土地上。又有谁知道盘中的饭食，每颗每粒都是农民用辛勤的劳动换来的呢？"
  },
  {
    type: "Shi",
    title: "回乡偶书",
    dynasty: "唐",
    author: "贺知章",
    content: "少小离家老大回，乡音无改鬓毛衰。\n儿童相见不相识，笑问客从何处来。",
    translation: "年少时离开家乡，到了迟暮之年才回来，口音没有改变，鬓角却已斑白。家乡的儿童们看见我，没有一个认识的，笑着问我是从哪里来的。"
  },
  {
    type: "Shi",
    title: "送孟浩然之广陵",
    dynasty: "唐",
    author: "李白",
    content: "故人西辞黄鹤楼，烟花三月下扬州。\n孤帆远影碧空尽，唯见长江天际流。",
    translation: "老朋友向我频频挥手，告别了黄鹤楼，在这柳絮如烟、繁花似锦的阳春三月去扬州远游。友人的孤船帆影渐渐地远去，消失在碧空的尽头，只看见长江浩浩荡荡地向天边流去。"
  },
  {
    type: "Shi",
    title: "赋得古原草送别",
    dynasty: "唐",
    author: "白居易",
    content: "离离原上草，一岁一枯荣。\n野火烧不尽，春风吹又生。\n远芳侵古道，晴翠接荒城。\n又送王孙去，萋萋满别情。",
    translation: "长在原野上的茂密青草，每年秋冬枯黄春来草色浓。野火无法将它烧尽，春风一吹它又卷土重生。远处的香草侵占了古老的道路，阳光下的绿色连着荒凉的城池。今天要送别朋友了，这繁茂的青草也充满了离别之情。"
  },
  {
    type: "Shi",
    title: "清明",
    dynasty: "唐",
    author: "杜牧",
    content: "清明时节雨纷纷，路上行人欲断魂。\n借问酒家何处有，牧童遥指杏花村。",
    translation: "江南清明时节细雨纷纷飘洒，路上羁旅行人个个落魄断魂。借问当地之人何处买酒浇愁？牧童笑而不答遥指杏花山村。"
  },
  {
    type: "Shi",
    title: "山行",
    dynasty: "唐",
    author: "杜牧",
    content: "远上寒山石径斜，白云生处有人家。\n停车坐爱枫林晚，霜叶红于二月花。",
    translation: "沿着弯弯曲曲的小路上山，在那白云深处居然还有人家。停下车来是因为喜爱这深秋枫林晚景，被霜染过的枫叶比二月的春花还要红。"
  },
  {
    type: "Shi",
    title: "秋夕",
    dynasty: "唐",
    author: "杜牧",
    content: "银烛秋光冷画屏，轻罗小扇扑流萤。\n天阶夜色凉如水，坐看牵牛织女星。",
    translation: "白色的蜡烛烛光映照在画屏上，显出几分萧瑟冷落。手拿丝罗小扇扑打着流萤。夜色中的石阶清凉如水，静坐凝视天河两旁的牵牛织女星。"
  },
  {
    type: "Shi",
    title: "江南春",
    dynasty: "唐",
    author: "杜牧",
    content: "千里莺啼绿映红，水村山郭酒旗风。\n南朝四百八十寺，多少楼台烟雨中。",
    translation: "辽阔的江南到处莺歌燕舞，绿树映衬红花，水边村寨、山麓城郭处处酒旗迎风招展。南朝遗留下的四百八十多座古寺，无数的楼台全笼罩在风烟云雨中。"
  },
  {
    type: "Shi",
    title: "乌衣巷",
    dynasty: "唐",
    author: "刘禹锡",
    content: "朱雀桥边野草花，乌衣巷口夕阳斜。\n旧时王谢堂前燕，飞入寻常百姓家。",
    translation: "朱雀桥边长满了野草野花，乌衣巷口只有夕阳斜照。当年王导、谢安檐下的燕子，如今已飞进寻常百姓家中。"
  },
  {
    type: "Shi",
    title: "望洞庭",
    dynasty: "唐",
    author: "刘禹锡",
    content: "湖光秋月两相和，潭面无风镜未磨。\n遥望洞庭山水翠，白银盘里一青螺。",
    translation: "洞庭湖的水光与秋月交相融合，水面波澜不惊，一平如镜。从远处遥望洞庭湖山水苍翠，好似白银盘里托着一枚青螺。"
  },
  {
    type: "Shi",
    title: "出塞",
    dynasty: "唐",
    author: "王昌龄",
    content: "秦时明月汉时关，万里长征人未还。\n但使龙城飞将在，不教胡马度阴山。",
    translation: "依旧是秦时的明月汉时的边关，征战万里远去的将士还没有回还。倘若攻袭龙城的卫青和飞将军李广今日依旧健在，绝不会让敌人的军队翻过阴山。"
  },
  {
    type: "Shi",
    title: "芙蓉楼送辛渐",
    dynasty: "唐",
    author: "王昌龄",
    content: "寒雨连江夜入吴，平明送客楚山孤。\n洛阳亲友如相问，一片冰心在玉壶。",
    translation: "迷蒙的烟雨笼罩着吴地江天，织成了一张无边无际的愁网。夜雨增添了萧瑟的秋意，也渲染出了离别的黯淡气氛。清晨从芙蓉楼出发送别好友，看着楚山孤零零地耸立在江畔。朋友啊，如果洛阳的亲戚朋友问起我，就请转告他们，我的心依然像玉壶里的冰一样晶莹纯洁。"
  },
  {
    type: "Shi",
    title: "凉州词",
    dynasty: "唐",
    author: "王翰",
    content: "葡萄美酒夜光杯，欲饮琵琶马上催。\n醉卧沙场君莫笑，古来征战几人回？",
    translation: "酒筵上甘醇的葡萄美酒盛满在夜光杯之中，正要畅饮时，马上琵琶也声声响起，仿佛催人出征。就算我醉卧在沙场上，也请诸位不要笑话，自古以来外出打仗的，有几个人能活着回来？"
  },
  {
    type: "Shi",
    title: "枫桥夜泊",
    dynasty: "唐",
    author: "张继",
    content: "月落乌啼霜满天，江枫渔火对愁眠。\n姑苏城外寒山寺，夜半钟声到客船。",
    translation: "月亮已落下乌鸦啼叫霜气满天，对着江边枫树和渔火忧愁而眠。姑苏城外那寂寞清静寒山古寺，半夜里敲钟的声音传到了客船。"
  },
  {
    type: "Shi",
    title: "别董大",
    dynasty: "唐",
    author: "高适",
    content: "千里黄云白日勋，北风吹雁雪纷纷。\n莫愁前路无知己，天下谁人不识君？",
    translation: "千里黄云蔽天日色暗淡，北风劲吹大雁在雪中翻飞。不要担心前路茫茫没有知己，普天之下哪个不认识你呢？"
  },
  {
    type: "Shi",
    title: "登高",
    dynasty: "唐",
    author: "杜甫",
    content: "风急天高猿啸哀，渚清沙白鸟飞回。\n无边落木萧萧下，不尽长江滚滚来。\n万里悲秋常作客，百年多病独登台。\n艰难苦恨繁霜鬓，潦倒新停浊酒杯。",
    translation: "风急天高猿猴啼叫显得十分悲哀，水清沙白的河洲上有鸟儿在盘旋。无边无际的树木萧萧地飘下落叶，望不到头的长江水滚滚奔腾而来。悲对秋景感慨万里漂泊常年为客，一生当中疾病缠身今日独上高台。历尽了艰难苦恨白发长满了双鬓，衰颓满心偏又暂停了浇愁的酒杯。"
  },
  {
    type: "Shi",
    title: "琵琶行",
    dynasty: "唐",
    author: "白居易",
    content: "浔阳江头夜送客，枫叶荻花秋瑟瑟。\n主人下马客在船，举酒欲饮无管弦。\n醉不成欢惨将别，别时茫茫江浸月。\n忽闻水上琵琶声，主人忘归客不发。\n寻声暗问弹者谁，琵琶声停欲语迟。\n移船相近邀相见，添酒回灯重开宴。\n千呼万唤始出来，犹抱琵琶半遮面。\n转轴拨弦三两声，未成曲调先有情。\n弦弦掩抑声声思，似诉平生不得志。\n低眉信手续续弹，说尽心中无限事。\n轻拢慢捻抹复挑，初为霓裳后六幺。\n大弦嘈嘈如急雨，小弦切切如私语。\n嘈嘈切切错杂弹，大珠小珠落玉盘。\n间关莺语花底滑，幽咽泉流冰下难。\n冰泉冷涩弦凝绝，凝绝不通声暂歇。\n别有幽愁暗恨生，此时无声胜有声。\n银瓶乍破水浆迸，铁骑突出刀枪鸣。\n曲终收拨当心画，四弦一声如裂帛。\n东船西舫悄无言，唯见江心秋月白。\n沉吟放拨插弦中，整顿衣裳起敛容。\n自言本是京城女，家在虾蟆陵下住。\n十三学得琵琶成，名属教坊第一部。\n曲罢曾教善才服，妆成每被秋娘妒。\n五陵年少争缠头，一曲红绡不知数。\n钿头银篦击节碎，血色罗裙翻酒污。\n今年欢笑复明年，秋月春风等闲度。\n弟走从军阿姨死，暮去朝来颜色故。\n门前冷落鞍马稀，老大嫁作商人妇。\n商人重利轻别离，前月浮梁买茶去。\n去来江口守空船，绕船月明江水寒。\n夜深忽梦少年事，梦啼妆泪红阑干。\n我闻琵琶已叹息，又闻此语重唧唧。\n同是天涯沦落人，相逢何必曾相识！\n我从去年辞别帝京，贬官卧病在浔阳城。浔阳地僻无音乐，一年到头听不到丝竹声。住近湓江地低湿，黄芦苦竹绕宅生。其间旦暮闻何物？杜鹃啼血猿哀鸣。春江花朝秋月夜，往往取酒还独倾。岂无山歌与村笛？呕哑嘲哳难为听。今夜闻君琵琶语，如听仙乐耳暂明。莫辞更坐弹一曲，为君翻作琵琶行。感我此言良久立，却坐促弦弦转急。凄凄不似向前声，满座重闻皆掩泣。座中泣下谁最多？江州司马青衫湿。",
    translation: "在浔阳江头夜里送别客人，枫树叶子和荻花在秋风中瑟瑟作响。主人下马和客人在船上饯别，举起酒杯想要喝酒，却因为没有音乐助兴而感到遗憾。喝醉了也不能尽兴，即将分别时心情凄惨，离别时只有茫茫江水倒映着明月。忽然听到水面上飘来琵琶声，主人忘记了回去，客人也不出发了。循着声音悄悄询问弹奏的人是谁，琵琶声停止了，想说话却迟迟没有开口。移船靠近邀请相见，添酒点灯重新摆起酒宴。千呼万唤她才走出来，还怀抱着琵琶半遮着脸面。转动琴轴拨动琴弦三两声，还没有弹成曲调就已经充满了情感。每一根琴弦都掩抑着低沉的声音，每一声都像是诉说着思念，好像在诉说平生不得志的经历。低眉信手连续弹奏，说尽了心中无限的往事。轻拢慢捻抹复挑，先弹《霓裳》后弹《六幺》。大弦嘈嘈像急雨，小弦切切像私语。嘈嘈切切错杂弹奏，大珠小珠落玉盘。花底黄莺语间关，冰下泉流幽咽难。冰泉冷涩琴弦凝结，凝结不通声音暂时停止。另有一种幽愁暗恨滋生，此时无声胜有声。银瓶突然破裂水浆迸溅，铁骑突然突出刀枪齐鸣。曲终收拨当心画，四弦一声像撕裂丝绸。东船西舫一片寂静，只看见江心秋月洁白。沉吟着放好拨子插在琴弦中，整理衣裳站起来收敛面容。自称本来是京城女子，家住在虾蟆陵下。十三岁就学会了弹琵琶，名字隶属于教坊第一部。曲罢曾教善才佩服，妆成每被秋娘嫉妒。五陵年少争相缠头，一曲红绡不知数。钿头银篦击节打碎，血色罗裙被酒溅污。今年欢笑复明年，秋月春风等闲度过。弟弟从军阿姨死去，时光流逝容颜衰老。门前冷落车马稀少，老大嫁作商人做妻子。商人重利轻别离，上个月去浮梁买茶。去来江口守空船，绕船月明江水寒冷。夜深忽然梦见少年事，梦中哭泣妆泪红阑干。我听了琵琶已经叹息，又听了这话更加叹息。同是天涯沦落人，相逢何必曾相识！我从去年辞别帝京，贬官卧病在浔阳城。浔阳地僻无音乐，一年到头听不到丝竹声。住近湓江地低湿，黄芦苦竹绕宅生长。中间早晚听到什么？杜鹃啼血猿哀鸣。春江花朝秋月夜，往往取酒还独自喝。岂无山歌与村笛？声音嘈杂难听。今夜听到你的琵琶声，像听仙乐耳朵暂时清明。不要推辞再坐下弹一曲，为你创作《琵琶行》。被我的话感动站立很久，退坐紧弦弦声更急。凄凄不似向前声，满座重闻都掩面哭泣。座中谁哭得最多？江州司马青衫湿。"
  },
  {
    type: "Shi",
    title: "陋室铭",
    dynasty: "唐",
    author: "刘禹锡",
    content: "山不在高，有仙则名。\n水不在深，有龙则灵。\n斯是陋室，惟吾德馨。\n苔痕上阶绿，草色入帘青。\n谈笑有鸿儒，往来无白丁。\n可以调素琴，阅金经。\n无丝竹之乱耳，无案牍之劳形。\n南阳诸葛庐，西蜀子云亭。\n孔子云：何陋之有？",
    translation: "山不在于高，有了神仙就有名气。水不在于深，有了龙就灵异。这是简陋的屋子，只是我的品德高尚就不感到简陋了。苔痕长到阶上，使台阶都绿了；草色映入帘内，使室内显得青葱。谈笑的都是博学的人，往来的没有平民。可以弹奏素朴的古琴，阅读佛经。没有管弦乐曲扰乱耳朵，没有官府公文劳累身心。南阳有诸葛亮的草庐，西蜀有扬子云的亭子。孔子说：有什么简陋的呢？"
  },
   // --- Pre-Tang ---
  {
    type: "Shi",
    title: "七步诗",
    dynasty: "魏晋",
    author: "曹植",
    content: "煮豆燃豆萁，豆在釜中泣。\n本是同根生，相煎何太急？",
    translation: "锅里煮着豆子，豆秸在锅底下燃烧，豆子在锅里面哭泣。豆子和豆秸本来是同一条根上生长出来的，豆秸怎能这样急迫地煎熬豆子呢？"
  },
  {
    type: "Shi",
    title: "观沧海",
    dynasty: "魏晋",
    author: "曹操",
    content: "东临碣石，以观沧海。\n水何澹澹，山岛竦峙。\n树木丛生，百草丰茂。\n秋风萧瑟，洪波涌起。\n日月之行，若出其中；\n星汉灿烂，若出其里。\n幸甚至哉，歌以咏志。",
    translation: "东行登上碣石山，来观赏那苍茫的海。海水多么宽阔浩荡，山岛高高地挺立在海边。树木和百草丛生，十分繁茂。秋风吹动树木发出悲凉的声音，海中涌着巨大的波浪。太阳和月亮的运行，好像是从这浩瀚的海洋中发出的。银河星光灿烂，好像是从这浩瀚的海洋中产生出来的。我很高兴，就用这首诗歌来表达自己内心的志向。"
  },
  {
    type: "Shi",
    title: "关雎",
    dynasty: "先秦",
    author: "诗经",
    content: "关关雎鸠，在河之洲。\n窈窕淑女，君子好逑。\n参差荇菜，左右流之。\n窈窕淑女，寤寐求之。",
    translation: "关关和鸣的雎鸠，相伴在河中的小洲。美丽贤淑的女子，是君子难得的配偶。长短不齐的荇菜，在水里左右摆动。美丽贤淑的女子，醒来睡去都想追求她。"
  },
  {
    type: "Shi",
    title: "短歌行",
    dynasty: "魏晋",
    author: "曹操",
    content: "对酒当歌，人生几何！譬如朝露，去日苦多。\n慨当以慷，忧思难忘。何以解忧？唯有杜康。\n青青子衿，悠悠我心。但为君故，沉吟至今。\n呦呦鹿鸣，食野之苹。我有嘉宾，鼓瑟吹笙。\n明明如月，何时可掇？忧从中来，不可断绝。\n越陌度阡，枉用相存。契阔谈讌，心念旧恩。\n月明星稀，乌鹊南飞。绕树三匝，何枝可依？\n山不厌高，海不厌深。周公吐哺，天下归心。",
    translation: "一边喝酒一边高歌，人生的岁月有多少。好比晨露转瞬即逝，逝去的时光实在太多！宴会上歌声慷慨激昂，心中的忧愁却难以遗忘。靠什么来排解忧闷？唯有豪饮美酒。那穿着青领（周代学士服装）的学子哟，你们令我朝夕思慕。只是因为您的缘故，让我沉痛吟诵至今。阳光下鹿群呦呦欢鸣，悠然自得啃食在绿坡。一旦四方贤才光临舍下，我将奏瑟吹笙宴请嘉宾。当空悬挂的皓月哟，什么时候才可以拾到；我久蓄于怀的忧愤哟，突然喷涌而出汇成长河。远方宾客踏着田间小路，一个个屈驾前来探望我。彼此久别重逢谈心宴饮，争着诉说往日的情谊。月光明亮星光稀疏，一群寻巢乌鹊向南飞去。绕树飞了三周，却找不到它们的栖身之所？高山不辞土石才见巍峨，大海不弃涓流才见壮阔。我愿如周公一般礼贤下士，愿天下的英杰真心归顺与我。"
  },
  // --- Song Dynasty (Song Shi & Ci) ---
  {
    type: "Shi",
    title: "示儿",
    dynasty: "宋",
    author: "陆游",
    content: "死去元知万事空，但悲不见九州同。\n王师北定中原日，家祭无忘告乃翁。",
    translation: "我本来就知道，当我死后，人间的一切就都和我无关了；但唯一使我痛心的，就是我没能亲眼看到祖国的统一。因此，当大宋军队收复了中原失地的那一天到来之时，你们举行家祭，千万别忘把这好消息告诉你们的父亲！"
  },
  {
    type: "Shi",
    title: "泊船瓜洲",
    dynasty: "宋",
    author: "王安石",
    content: "京口瓜洲一水间，钟山只隔数重山。\n春风又绿江南岸，明月何时照我还？",
    translation: "京口和瓜洲之间只隔着一条长江，钟山也只隔着几层山。温柔的春风又吹绿了大江南岸，天上的明月什么时候才能照着我回到家乡呢？"
  },
  {
    type: "Shi",
    title: "题西林壁",
    dynasty: "宋",
    author: "苏轼",
    content: "横看成岭侧成峰，远近高低各不同。\n不识庐山真面目，只缘身在此山中。",
    translation: "从正面、侧面看庐山山岭连绵起伏、山峰耸立，从远处、近处、高处、低处看庐山，庐山呈现各种不同的样子。我之所以认不清庐山真正的面目，是因为我人身处在庐山之中。"
  },
  {
    type: "Shi",
    title: "惠崇春江晚景",
    dynasty: "宋",
    author: "苏轼",
    content: "竹外桃花三两枝，春江水暖鸭先知。\n蒌蒿满地芦芽短，正是河豚欲上时。",
    translation: "竹林外两三枝桃花初放，鸭子在水中嬉戏，它们最先察觉了初春江水的回暖。河滩上已经满是蒌蒿，芦笋也开始抽芽，而河豚此时正要逆流而上，从大海回游到江河里来了。"
  },
  {
    type: "Shi",
    title: "饮湖上初晴后雨",
    dynasty: "宋",
    author: "苏轼",
    content: "水光潋滟晴方好，山色空蒙雨亦奇。\n欲把西湖比西子，淡妆浓抹总相宜。",
    translation: "在灿烂的阳光照耀下，西湖水波荡漾，波光闪闪，十分美丽。在雨幕笼罩下，西湖周围的群山，迷蒙一片，若有若无，非常奇妙。如果把西湖比作美女西施，那么无论是淡妆还是浓抹，她都非常适宜。"
  },
  {
    type: "Shi",
    title: "六月二十七日望湖楼醉书",
    dynasty: "宋",
    author: "苏轼",
    content: "黑云翻墨未遮山，白雨跳珠乱入船。\n卷地风来忽吹散，望湖楼下水如天。",
    translation: "乌云翻滚像泼洒的墨汁尚未遮住山，白花花雨点像跳动的珍珠乱窜入船。卷地而来的大风忽然把雨云吹散，望湖楼下的湖水像天空一样宽阔一片。"
  },
  {
    type: "Shi",
    title: "赠刘景文",
    dynasty: "宋",
    author: "苏轼",
    content: "荷尽已无擎雨盖，菊残犹有傲霜枝。\n一年好景君须记，最是橙黄橘绿时。",
    translation: "荷花凋谢连那擎雨的荷叶也枯萎了，只有那开败了菊花的花枝还傲寒斗霜。一年中最好的景致你一定要记住，那就是在橙子金黄、橘子青绿的秋末冬初的时节啊。"
  },
  {
    type: "Shi",
    title: "夏日绝句",
    dynasty: "宋",
    author: "李清照",
    content: "生当作人杰，死亦为鬼雄。\n至今思项羽，不肯过江东。",
    translation: "活着就要当人中的俊杰，死了也要做鬼中的英雄。人们到现在还思念项羽，只因他不肯苟且偷生窜回江东。"
  },
  {
    type: "Shi",
    title: "闻官军收河南河北",
    dynasty: "唐",
    author: "杜甫",
    content: "剑外忽传收蓟北，初闻涕泪满衣裳。\n却看妻子愁何在，漫卷诗书喜欲狂。\n白日放歌须纵酒，青春作伴好还乡。\n即从巴峡穿巫峡，便下襄阳向洛阳。",
    translation: "剑门关外，喜讯忽传，官军收复冀北一带。高兴之余，泪洒衣裳。回头看妻儿的愁云，也早已消散一空。胡乱收卷诗书，我高光得快要发狂！白天须纵情歌唱，放声高歌，陪伴着大好春光奔回故乡。我的心仿佛立即穿过巴峡，飞过巫峡，到了襄阳，奔向洛阳。"
  },
  {
    type: "Ci",
    title: "水调歌头·明月几时有",
    dynasty: "宋",
    author: "苏轼",
    content: "丙辰中秋，欢饮达旦，大醉，作此篇，兼怀子由。\n明月几时有？把酒问青天. 不知天上宫阙，今夕是何年. 我欲乘风归去，又恐琼楼玉宇，高处不胜寒. 起舞弄清影，何似在人间.\n转朱阁，低绮户，照无眠. 不应有恨，何事长向别时圆？人有悲欢离合，月有阴晴圆缺，此事古难全. 但愿人长久，千里共婵娟.",
    translation: "丙辰年的中秋节，高兴地喝酒直到第二天早晨，喝到大醉，写了这首词，同时思念弟弟子由。\n明月从什么时候才开始出现的？我端起酒杯遥问苍天。不知道在天上的宫殿，何年何月。我想要乘御清风回到天上，又恐怕在美玉砌成的楼宇，高高在上，承受不了寒冷。翩翩起舞玩赏着月下清影，哪像是在人间。\n月儿转过朱红色的楼阁，低低地挂在雕花的窗户上，照着没有睡意的自己。明月不该对人们有什么怨恨吧，为什么偏在人们离别时才圆呢？人有悲欢离合的变迁，月有阴晴圆缺的转换，这种事自古来难以周全。只希望这世上所有人的亲人能平安健康，即便相隔千里，也能共享这美好的月光。"
  },
  {
    type: "Ci",
    title: "虞美人·春花秋月何时了",
    dynasty: "五代",
    author: "李煜",
    content: "春花秋月何时了？往事知多少. 小楼昨夜又东风，故国不堪回首月明中。\n雕栏玉砌应犹在，只是朱颜改. 问君能有几多愁？恰似一江春水向东流.",
    translation: "这年的时光什么时候才能结束，往事知道有多少！昨夜小楼上又吹来了春风，在这皓月当空的夜晚，怎承受得了回忆故国的伤痛。\n精雕细刻的栏杆、玉石砌成的台阶应该还在，只是所怀念的人已衰老。要问我心中有多少哀愁，就像这不尽的滔滔春水滚滚东流。"
  },
  {
    type: "Ci",
    title: "满江红·写怀",
    dynasty: "宋",
    author: "岳飞",
    content: "怒发冲冠，凭栏处、潇潇雨歇. 抬望眼、仰天长啸，壮怀激烈. 三十功名尘与土，八千里路云和月. 莫等闲、白了少年头，空悲切.\n靖康耻，犹未雪. 臣子恨，何时灭. 驾长车，踏破贺兰山缺. 壮志饥餐胡虏肉，笑谈渴饮匈奴血. 待从头、收拾旧山河，朝天阙.",
    translation: "我怒发冲冠，独自登高凭栏，一阵急骤的潇潇雨歇。抬头远望，我禁不住仰天长啸，一片报国之心充满心怀。三十多年来虽已建立一些功名，但如同尘土微不足道，南北转战八千里，经过多少风云人生。好男儿，要抓紧时间为国建功立业，不要空空将青春消磨，等白了少年头，悔恨悲切。\n靖康之变的耻辱，至今仍然没有被雪洗。作为国家臣子的愤恨，何时才能泯灭！我要驾着战车向北飞驰，踏破那匈奴占据的贺兰山缺。我满怀壮志，恨不得吃敌人的肉，谈笑渴了喝匈奴的血。待我重新收复旧日山河，再带着捷报向国家报告胜利的消息！"
  },
  {
    type: "Ci",
    title: "念奴娇·赤壁怀古",
    dynasty: "宋",
    author: "苏轼",
    content: "大江东去，浪淘尽，千古风流人物. 故垒西边，人道是，三国周郎赤壁. 乱石穿空，惊涛拍岸，卷起千堆雪. 江山如画，一时多少豪杰.\n遥想公瑾当年，小乔初嫁了，雄姿英发. 羽扇纶巾，谈笑间，樯橹灰飞烟灭. 故国神游，多情应笑我，早生华发. 人生如梦，一尊还酹江月.",
    translation: "长江朝东流去，千百年来，所有才华横溢的英雄豪杰，都被长江滚滚的波浪冲洗掉了。那旧营垒的西边，人们说那就是三国周瑜大败曹操的赤壁。陡峭不平的石壁插入天空，惊人的巨浪拍打着江岸，卷起千堆雪白的浪花。江山如画，一时间多少英雄豪杰。\n遥想当年的周瑜春风得意，绝代佳人小乔刚嫁给他，他英姿奋发豪气满怀。手摇羽扇头戴纶巾，谈笑之间，强敌的战船烧得灰飞烟灭。我今日神游当年的战地，可笑我多情善感，过早地生出白发。人生犹如一场梦，且洒一杯酒祭奠江上的明月。"
  },
  {
    type: "Ci",
    title: "声声慢·寻寻觅觅",
    dynasty: "宋",
    author: "李清照",
    content: "寻寻觅觅，冷冷清清，凄凄惨惨戚戚. 乍暖还寒时候，最难将息. 三杯两盏淡酒，怎敌他、晚来风急？雁过也，正伤心，却是旧时相识.\n满地黄花堆积. 憔悴损，如今有谁堪摘？守着窗儿，独自怎生得黑？梧桐更兼细雨，到黄昏、点点滴滴. 这次第，怎一个愁字了得！",
    translation: "苦苦地寻寻觅觅，却只见冷冷清清，怎不让人凄惨悲戚。乍暖还寒的时节，最难保养休息。喝三杯两盏淡酒，怎能抵得住早晨的急风？一行大雁从眼前飞过，更让人伤心，因为都是旧日的相识。\n园中菊花堆积满地，已经憔悴不堪，如今还有谁来采摘？守着窗儿，独自一人怎能熬到天黑？梧桐叶上细雨淋漓，到黄昏时分，还是点点滴滴。这般情景，怎么能用一个“愁”字了得！"
  },
  {
    type: "Ci",
    title: "破阵子·为陈同甫赋壮词以寄",
    dynasty: "宋",
    author: "辛弃疾",
    content: "醉里挑灯看剑，梦回吹角连营. 八百里分麾下炙，五十弦翻塞外声. 沙场秋点兵.\n马作的卢飞快，弓如霹雳弦惊. 了却君王天下事，赢得生前身后名. 可怜白发生！",
    translation: "醉梦里挑亮油灯观看宝剑，梦中回到了号角吹响的军营。把牛肉分给部下享用，让乐器奏起雄壮的军乐。在秋天的战场上检阅军队。\n战马像的卢马一样飞快奔跑，弓箭像惊雷一样震耳离弦。一心想完成替君王收复国家失地的大业，取得世代相传的美名。可惜已成了白发人！"
  },
  {
    type: "Ci",
    title: "永遇乐·京口北固亭怀古",
    dynasty: "宋",
    author: "辛弃疾",
    content: "千古江山，英雄无觅孙仲谋处. 舞榭歌台，风流总被雨打风吹去. 斜阳草树，寻常巷陌，人道寄奴曾住. 想当年，金戈铁马，气吞万里如虎.\n元嘉草草，封狼居胥，赢得仓皇北顾. 四十三年，望中犹记，烽火扬州路. 可堪回首，佛狸祠下，一片神鸦社鼓. 凭谁问：廉颇老矣，尚能饭否？",
    translation: "历经千古的江山，再也找不到像孙权那样的英雄了。当年的舞榭歌台，英雄人物的风流余韵，都被雨打风吹，一去不复返了。夕阳照着草木，普通的街巷，人们说那是寄奴曾居住过的地方。回想当年，他领军北伐、收复失地的时候，金戈铁马，气吞万里，何等威猛。\n然而宋文帝刘义隆好大喜功，仓促北伐，却落得个兵败如山倒、仓皇南逃的惨状。四十三年过去了，向北遥望，还记得当年扬州一带烽火连天的战乱景象。往事真不堪回首，在敌占区里，后魏皇帝佛狸的庙前，香烟缭绕，充满了一片神鸦社鼓的迷信景象。还有谁会问，廉颇老了，饭量还好吗？"
  },
  {
    type: "Ci",
    title: "清平乐·村居",
    dynasty: "宋",
    author: "辛弃疾",
    content: "茅檐低小，溪上青青草. 醉里吴音相媚好，白发谁家翁媪？\n大儿锄豆溪东，中儿正织鸡笼. 最喜小儿亡赖，溪头卧剥莲蓬.",
    translation: "草屋的茅檐又低又小，溪边长满了碧绿的青草。含有醉意的吴地口音听起来温柔美好，那满头白发的是谁家的公婆父老？大儿子在溪东边的豆田锄草，二儿子正忙于编织鸡笼。最令人喜爱的是小儿子，他正横卧在溪头草丛，剥着刚摘下的莲蓬。"
  },
  {
    type: "Ci",
    title: "西江月·夜行黄沙道中",
    dynasty: "宋",
    author: "辛弃疾",
    content: "明月别枝惊鹊，清风半夜鸣蝉. 稻花香里说丰年，听取蛙声一片.\n七八个星天外，两三点雨山前. 旧时茅店社林边，路转溪桥忽见.",
    translation: "天边的明月升上了树梢，惊飞了栖息在枝头的喜鹊。清凉的晚风仿佛吹来了远处的蝉叫声。在稻谷的香气里，人们谈论着丰收的年景，耳边传来一阵阵青蛙的叫声。天空中轻云漂浮，闪烁的星星时隐时现，山前下起了淅淅沥沥的小雨。往日的小茅草屋还在土地庙的树林旁，道路转过溪水的源头，它便忽然出现在眼前。"
  },
  // --- Ming/Qing/Others ---
  {
    type: "Shi",
    title: "石灰吟",
    dynasty: "明",
    author: "于谦",
    content: "千锤万凿出深山，烈火焚烧若等闲。\n粉骨碎身浑不怕，要留清白在人间。",
    translation: "经过千万次锤打出深山，熊熊烈火焚烧也视若等闲。即使粉身碎骨也毫不惧怕，只要把高尚的节操留在人世间。"
  },
  {
    type: "Shi",
    title: "竹石",
    dynasty: "清",
    author: "郑燮",
    content: "咬定青山不放松，立根原在破岩中。\n千磨万击还坚劲，任尔东西南北风。",
    translation: "紧紧咬定青山不放松，原本深深扎根在岩石缝中。经受了千万种磨难打击，它依然那么坚强，不管你是刮西风还是刮北风。"
  },
  {
    type: "Shi",
    title: "己亥杂诗",
    dynasty: "清",
    author: "龚自珍",
    content: "浩荡离愁白日斜，吟鞭东指即天涯。\n落红不是无情物，化作春泥更护花。",
    translation: "浩浩荡荡的离别愁绪向着日落西斜的远处延伸，离开北京，马鞭向东一挥，感觉就是天涯海角了。我辞官归乡，有如从枝头上掉下来的落花，但它却不是无情之物，化成了春天的泥土，还能起着培育下一代鲜花的作用。"
  },
  {
    type: "Ci",
    title: "天净沙·秋思",
    dynasty: "元",
    author: "马致远",
    content: "枯藤老树昏鸦，小桥流水人家，古道西风瘦马。\n夕阳西下，断肠人在天涯。",
    translation: "枯萎的藤蔓，缠绕着古树，黄昏时分的乌鸦飞回树上栖息。小桥下，流水潺潺，旁边有几户人家。在古老荒凉的道路上，秋风萧瑟，一匹疲惫的瘦马驮着游子前行。\n夕阳向西缓缓落下，极度忧伤的旅人还在天涯漂泊。"
  },
  {
    type: "Shi",
    title: "墨梅",
    dynasty: "元",
    author: "王冕",
    content: "我家洗砚池头树，朵朵花开淡墨痕。\n不要人夸好颜色，只留清气满乾坤。",
    translation: "我家洗砚池边有一棵梅树，朵朵梅花都呈现出淡淡的墨色。不需要别人夸奖颜色多么好看，只是要将清高正气留在天地之间。"
  }
];

// --- Icons ---
const PrinterIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 6 2 18 2 18 9"></polyline>
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2-2v5a2 2 0 0 1-2 2h-2"></path>
    <rect x="6" y="14" width="12" height="8"></rect>
  </svg>
);

const SearchIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>
);

const LoadingSpinner = () => (
  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-stone-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

const ChevronRightIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6"></polyline>
  </svg>
);

const WrenchIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>
  </svg>
);

// --- Helper: Robust API Key Retrieval & Sanitization ---
const cleanKey = (key: string | undefined): string | undefined => {
  if (!key) return undefined;
  let cleaned = key.trim();
  if ((cleaned.startsWith('"') && cleaned.endsWith('"')) || 
      (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
    cleaned = cleaned.substring(1, cleaned.length - 1);
  }
  return cleaned;
};

// IMPROVED: Safely try to read from multiple environment variable patterns
const getApiKeyInfo = () => {
  let key: string | undefined = undefined;
  
  // Helper to safely read process.env
  const safeProcessEnv = (name: string) => {
    try {
      // @ts-ignore
      return process?.env?.[name];
    } catch (e) {
      return undefined;
    }
  };

  // Helper to safely read import.meta.env
  const safeImportMetaEnv = (name: string) => {
    try {
      // @ts-ignore
      return import.meta?.env?.[name];
    } catch (e) {
      return undefined;
    }
  };

  // List of candidate variable names to check, prioritized
  const candidates = [
    'VITE_DEEPSEEK_API_KEY',
    'NEXT_PUBLIC_DEEPSEEK_API_KEY',
    'DEEPSEEK_API_KEY',
    'VITE_API_KEY',
    'NEXT_PUBLIC_API_KEY',
    'REACT_APP_API_KEY',
    'API_KEY'
  ];

  for (const name of candidates) {
    // Check process.env first
    let val = safeProcessEnv(name);
    if (val) return { key: cleanKey(val), source: `process.env.${name}` };

    // Check import.meta.env second
    val = safeImportMetaEnv(name);
    if (val) return { key: cleanKey(val), source: `import.meta.env.${name}` };
  }

  return { key: undefined, source: "None" };
};

// --- Components ---

const App = () => {
  const [query, setQuery] = useState('');
  const [poem, setPoem] = useState<Poem | null>(null);
  const [candidates, setCandidates] = useState<Poem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dataSource, setDataSource] = useState<'local' | 'api' | 'apiopen' | null>(null);
  const [selectedFont, setSelectedFont] = useState<string>('font-calligraphy');
  
  // Settings / Key Config
  const [showSettings, setShowSettings] = useState(false);
  const [apiProvider, setApiProvider] = useState<ApiProvider>('deepseek');
  const [customKey, setCustomKey] = useState<string>('');
  const [customBaseUrl, setCustomBaseUrl] = useState<string>('https://api.deepseek.com');
  const [envKeyInfo, setEnvKeyInfo] = useState<{key: string | undefined, source: string}>({key: undefined, source: "None"});

  // Debugging
  const [lastErrorDetail, setLastErrorDetail] = useState<any>(null);

  useEffect(() => {
    setPoem(LOCAL_POEMS[0]);
    setCandidates(LOCAL_POEMS.slice(0, 5));
    setDataSource('local');
    
    // Auto-detect config based on Environment Variable
    const info = getApiKeyInfo();
    setEnvKeyInfo(info);
    
    if (info.key) {
      if (info.key.startsWith('AIza')) {
        // ONLY switch to Gemini if it is explicitly a Google Key
        setApiProvider('gemini');
        setCustomBaseUrl(''); 
        console.log(`Auto-detected Google Gemini key from ${info.source}`);
      } else {
        // For everything else (sk-..., or custom), Default to DeepSeek logic
        setApiProvider('deepseek');
        setCustomBaseUrl('https://api.deepseek.com');
        console.log(`Auto-detected DeepSeek/OpenAI key from ${info.source}`);
      }
    }
  }, []);

  const getEffectiveKey = () => {
    if (customKey) return customKey;
    return envKeyInfo.key;
  };

  // --- External API Search ---
  const searchApiOpenTop = async (keyword: string): Promise<Poem[]> => {
    try {
      const results = await Promise.allSettled([
        fetch('https://api.apiopen.top/api/getTangPoetry?page=1&count=20').then(r => r.json()),
        fetch('https://api.apiopen.top/api/getSongPoetry?page=1&count=20').then(r => r.json())
      ]);

      const rawPoems: any[] = [];
      results.forEach((res, index) => {
        const dynasty = index === 0 ? '唐' : '宋';
        if (res.status === 'fulfilled' && res.value.code === 200 && Array.isArray(res.value.result)) {
           rawPoems.push(...res.value.result.map((p: any) => ({ ...p, _dynasty: dynasty })));
        }
      });

      let filtered = rawPoems.filter(p => 
        p.title?.includes(keyword) || p.author?.includes(keyword) || p.content?.includes(keyword)
      );
      
      if (filtered.length === 0) return [];

      return filtered.map((p: any) => {
        const cleanContent = p.content.replace(/\|/g, '\n').replace(/。/g, '。\n').trim();
        const lines = cleanContent.split('\n').filter((l: string) => l.trim());
        const isUniform = lines.every((l: string) => l.length === lines[0].length);
        const type = (p._dynasty === '唐' || isUniform) ? 'Shi' : 'Ci';

        return {
          type,
          title: p.title || '无题',
          dynasty: p._dynasty || '未知',
          author: p.authors || p.author || '佚名',
          content: cleanContent,
          translation: "（来自 apiopen.top 网络库，暂无译文）"
        };
      });

    } catch (e) {
      console.warn("ApiOpenTop fetch failed", e);
      return [];
    }
  };

  const callOpenAICompatibleAPI = async (apiKey: string, prompt: string): Promise<Poem[]> => {
    const baseUrl = customBaseUrl.replace(/\/+$/, '');
    const url = `${baseUrl}/chat/completions`;
    
    // Heuristic: If url contains deepseek, use deepseek-chat. Else generic gpt-3.5-turbo.
    const isDeepSeek = baseUrl.includes("deepseek");
    const modelName = isDeepSeek ? "deepseek-chat" : "gpt-3.5-turbo";

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: modelName,
        messages: [
          {
            role: "system",
            content: `You are a Chinese poetry expert. Return JSON ONLY. The response must be a valid JSON Array of objects. Each object must have these keys: "type" ("Shi" or "Ci"), "title", "dynasty", "author", "content" (the poem text), and "translation" (Modern Chinese translation/白话文译文).`
          },
          {
            role: "user",
            content: `Find up to 5 Chinese poems matching: "${prompt}". Ensure the "translation" field is in Simplified Chinese (简体中文).`
          }
        ],
        stream: false,
        // DeepSeek supports json_object response format
        response_format: { type: "json_object" } 
      })
    });

    if (!response.ok) {
       const errBody = await response.text();
       throw new Error(`API Error ${response.status}: ${errBody}`);
    }

    const data = await response.json();
    const contentStr = data.choices?.[0]?.message?.content;
    if (!contentStr) throw new Error("Empty response from API");
    
    // Parse JSON from content string (it might be wrapped in ```json ... ```)
    let jsonStr = contentStr.trim();
    if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.replace(/^```(json)?/, '').replace(/```$/, '');
    }

    const result = JSON.parse(jsonStr);
    // Handle if the API returned { poems: [...] } or just [...]
    if (Array.isArray(result)) return result;
    if (result.poems && Array.isArray(result.poems)) return result.poems;
    
    // Fallback if structure is unknown but valid JSON
    return Object.values(result).find(v => Array.isArray(v)) as Poem[] || [];
  };

  const handleSearch = async (e: React.FormEvent | null) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setLastErrorDetail(null);
    setCandidates([]);
    setDataSource(null);

    const normalizedQuery = query.trim().toLowerCase();
    
    // 1. Local Search (Instant)
    const localMatches = LOCAL_POEMS.filter(p => 
      p.title.includes(normalizedQuery) || 
      p.author.includes(normalizedQuery) || 
      p.content.includes(normalizedQuery)
    );

    if (localMatches.length > 0) {
      setCandidates(localMatches);
      setPoem(localMatches[0]);
      setDataSource('local');
      setLoading(false);
      return;
    }

    // 2. ApiOpenTop (No Key Required)
    const openApiResults = await searchApiOpenTop(normalizedQuery);
    if (openApiResults.length > 0) {
       setCandidates(openApiResults);
       setPoem(openApiResults[0]);
       setDataSource('apiopen');
       setLoading(false);
       return;
    }

    // 3. AI Generation (DeepSeek Default or Gemini)
    try {
      const apiKey = getEffectiveKey();
      
      if (!apiKey) {
         setError("本地库未收录，且未检测到 API Key。请点击下方“设置”按钮配置 DeepSeek 或 Google Key。");
         setLoading(false);
         return;
      }

      let results: Poem[] = [];

      // Check specifically if the user manually selected Gemini or if it was auto-detected as Gemini
      if (apiProvider === 'gemini') {
          const ai = new GoogleGenAI({ apiKey: apiKey });
          const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Find up to 5 Chinese poems matching: "${query}". Return JSON. Translation must be in Simplified Chinese.`,
            config: {
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING },
                    title: { type: Type.STRING },
                    dynasty: { type: Type.STRING },
                    author: { type: Type.STRING },
                    content: { type: Type.STRING },
                    translation: { type: Type.STRING, description: "Modern Chinese Translation (白话文)" }
                  },
                  required: ["type", "title", "dynasty", "author", "content", "translation"]
                }
              }
            }
          });
          const text = response.text;
          if (text) {
             results = JSON.parse(text) as Poem[];
          }
      } else {
          // DEFAULT: Custom / DeepSeek
          // If we are here, we are using DeepSeek or Custom
          results = await callOpenAICompatibleAPI(apiKey, query);
      }

      if (results && results.length > 0) {
        setCandidates(results);
        setPoem(results[0]);
        setDataSource('api');
      } else {
        setError("AI 未找到相关诗词，请尝试更换关键词。");
      }
    } catch (err: any) {
      console.error("Search Error:", err);
      setLastErrorDetail(err);
      
      let userMessage = "搜索服务暂时不可用。";
      
      if (err instanceof Error) {
         if (err.message.includes("Failed to fetch") || err.name === "TypeError") {
             userMessage = apiProvider === 'gemini' 
               ? "无法连接到 Google AI 服务。请检查网络或在“设置”中切换到 DeepSeek。"
               : "无法连接到 AI 服务端点，请检查 Base URL 是否正确。";
         } else if (err.message.includes("401") || err.message.includes("403")) {
             userMessage = "API Key 无效或未授权。请检查配置。";
         } else if (err.message.includes("429")) {
             userMessage = "请求过于频繁，API 配额超限。";
         } else {
             userMessage = `搜索出错: ${err.message}`;
         }
      }
      setError(userMessage);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const selectPoem = (p: Poem) => {
    setPoem(p);
    if (!candidates.includes(p)) {
      setCandidates([p, ...candidates]);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center relative">
      <header className="w-full bg-stone-800 text-stone-100 py-4 px-6 shadow-md no-print flex justify-between items-center z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-stone-100 text-stone-800 rounded-sm flex items-center justify-center font-calligraphy text-xl">墨</div>
          <h1 className="text-xl font-serif tracking-widest">墨韵 · MoYun</h1>
        </div>
        <div className="text-xs text-stone-400 font-sans hidden md:block">古诗词排版打印工具</div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-8 flex flex-col md:flex-row gap-8">
        <div className="w-full md:w-1/3 lg:w-1/4 flex flex-col gap-6 no-print h-full">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-stone-200">
            <h2 className="text-lg font-serif mb-4 text-stone-700">寻诗</h2>
            <form onSubmit={handleSearch} className="flex flex-col gap-3">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="输入诗名、作者或名句..."
                className="w-full border border-stone-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-stone-500 font-serif bg-stone-50"
              />
              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-stone-800 hover:bg-stone-700 text-white font-serif py-2 rounded transition-colors flex items-center justify-center gap-2"
              >
                {loading ? <LoadingSpinner /> : <SearchIcon />}
                {loading ? '吟咏中...' : '搜索'}
              </button>
            </form>
            
            {/* Status Indicator & Settings Trigger */}
            <div className="mt-2 flex items-center justify-between text-[10px] text-stone-400">
              <span className="flex-1 truncate pr-2">
                 模式: {apiProvider === 'gemini' ? 'Google Gemini' : (apiProvider === 'deepseek' ? 'DeepSeek' : 'Custom AI')}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <span className={getEffectiveKey() ? "text-green-600 font-bold" : "text-red-400"}>
                  {getEffectiveKey() ? "Key就绪" : "Key缺失"}
                </span>
                <button onClick={() => setShowSettings(true)} className="text-stone-600 hover:text-stone-900 flex items-center gap-1 border border-stone-300 px-2 py-0.5 rounded bg-stone-100" title="API 设置">
                  <WrenchIcon /> 设置
                </button>
              </div>
            </div>
            
            {error && (
              <div className="mt-3 p-3 bg-red-50 border border-red-100 rounded text-red-600 text-xs leading-relaxed">
                <strong>出错提示：</strong><br/>
                {error}
              </div>
            )}

            {dataSource === 'local' && !loading && (
              <p className="text-green-700 text-xs mt-2 flex items-center gap-1 bg-green-50 p-2 rounded border border-green-100">
                 ✓ 已从本地典藏库加载
              </p>
            )}
             {dataSource === 'apiopen' && !loading && (
              <p className="text-indigo-700 text-xs mt-2 flex items-center gap-1 bg-indigo-50 p-2 rounded border border-indigo-100">
                 🌐 已从 ApiOpenTop 获取
              </p>
            )}
             {dataSource === 'api' && !loading && (
              <p className="text-blue-700 text-xs mt-2 flex items-center gap-1 bg-blue-50 p-2 rounded border border-blue-100">
                 ☁ 已从 {apiProvider === 'gemini' ? 'Google' : 'AI'} 云端获取
              </p>
            )}
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-stone-200">
             <h2 className="text-lg font-serif mb-4 text-stone-700">字体设置</h2>
             <div className="grid grid-cols-2 gap-2">
                {FONT_OPTIONS.map((font) => (
                  <button
                    key={font.id}
                    onClick={() => setSelectedFont(font.className)}
                    className={`py-2 px-3 text-sm rounded border transition-colors ${
                      selectedFont === font.className 
                        ? 'bg-stone-800 text-white border-stone-800' 
                        : 'bg-stone-50 text-stone-600 border-stone-200 hover:border-stone-400'
                    }`}
                  >
                    <span className={font.className}>{font.name}</span>
                  </button>
                ))}
             </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-stone-200">
             <h2 className="text-lg font-serif mb-4 text-stone-700">操作</h2>
             <button 
                onClick={handlePrint}
                disabled={!poem}
                className="w-full border-2 border-stone-800 text-stone-800 hover:bg-stone-100 font-serif py-2 rounded transition-colors flex items-center justify-center gap-2"
              >
                <PrinterIcon />
                打印 (A4)
              </button>
          </div>

          {candidates.length > 0 && (
            <div className="bg-white p-6 rounded-lg shadow-sm border border-stone-200 flex-1 overflow-hidden flex flex-col">
              <h2 className="text-lg font-serif mb-4 text-stone-700">
                 {dataSource === 'local' ? '本地匹配' : '搜索结果'}
              </h2>
              <ul className="space-y-2 overflow-y-auto pr-1">
                {candidates.map((p, idx) => {
                  const isSelected = poem === p;
                  return (
                    <li 
                      key={idx} 
                      onClick={() => selectPoem(p)}
                      className={`cursor-pointer p-3 rounded transition-all border border-transparent flex items-center justify-between group
                        ${isSelected 
                          ? 'bg-stone-100 border-stone-300 shadow-inner' 
                          : 'hover:bg-stone-50 hover:border-stone-200'}`}
                    >
                      <div className="overflow-hidden">
                        <div className={`font-bold font-serif truncate ${isSelected ? 'text-stone-900' : 'text-stone-700'}`}>
                          {p.title}
                        </div>
                        <div className="text-xs text-stone-500 truncate">
                          [{p.dynasty}] {p.author}
                        </div>
                      </div>
                      {isSelected && <div className="text-stone-400"><ChevronRightIcon /></div>}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        <div className="flex-1 flex justify-center bg-stone-200/50 p-4 md:p-8 rounded-xl overflow-auto no-print-bg">
          {poem ? (
            <div className="a4-page bg-white shadow-2xl relative">
              <div className="absolute inset-0 m-4 border-2 border-stone-800 pointer-events-none"></div>
              <div className="absolute inset-0 m-5 border border-stone-300 pointer-events-none"></div>

              <div className="h-full flex flex-col px-16 py-20 text-center">
                
                <div className="mb-12">
                  <h1 className={`text-5xl mb-6 leading-relaxed ${selectedFont} text-stone-900`}>
                    {poem.title}
                  </h1>
                  <div className="flex justify-center items-center gap-3 text-xl font-serif text-stone-600">
                    <span className="px-2 py-0.5 border border-stone-300 rounded text-sm bg-stone-50">
                      {poem.dynasty}
                    </span>
                    <span className="tracking-widest font-medium">
                      {poem.author}
                    </span>
                  </div>
                </div>

                <div className="mb-16 flex-1 flex items-center justify-center">
                   {poem.type === 'Ci' ? (
                     <div className="w-full px-4 md:px-12 text-left">
                       {poem.content.split('\n').map((para, i) => (
                         <p key={i} className={`text-2xl md:text-3xl text-stone-800 leading-loose tracking-widest indent-[2em] text-justify mb-4 last:mb-0 ${selectedFont}`}>
                           {para}
                         </p>
                       ))}
                     </div>
                   ) : (
                     <div className={`text-3xl text-stone-800 leading-loose tracking-widest whitespace-pre-wrap text-center ${selectedFont}`}>
                       {poem.content}
                     </div>
                   )}
                </div>

                <div className="w-16 h-1 bg-stone-200 mx-auto mb-10 rounded-full"></div>

                <div className="text-left bg-stone-50 p-8 rounded-lg border border-stone-100 mb-auto">
                  <h3 className="text-lg font-bold text-stone-400 mb-3 uppercase tracking-widest font-sans border-b border-stone-200 pb-2">
                    译文
                  </h3>
                  <p className="text-stone-700 font-serif text-lg leading-loose text-justify">
                    {poem.translation}
                  </p>
                </div>

                <div className="mt-12 text-center">
                  <div className="text-stone-300 text-xs tracking-[0.5em] font-serif uppercase">MoYun Printer</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-stone-400 font-serif">
              请搜索一首诗词开始...
            </div>
          )}
        </div>
      </main>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowSettings(false)}>
           <div className="bg-white p-6 rounded-lg max-w-lg w-full shadow-xl" onClick={e => e.stopPropagation()}>
              <h3 className="text-xl font-bold mb-4 border-b pb-2 flex items-center gap-2">
                <WrenchIcon /> API 设置 (Settings)
              </h3>
              
              <div className="space-y-5">
                 {/* Provider Selection */}
                 <div>
                   <label className="block text-sm font-bold text-stone-700 mb-1">AI 服务商 (Provider)</label>
                   <div className="grid grid-cols-3 gap-2">
                     <button 
                        onClick={() => { setApiProvider('gemini'); setCustomBaseUrl(''); }}
                        className={`py-2 text-sm border rounded ${apiProvider === 'gemini' ? 'bg-stone-800 text-white border-stone-800' : 'text-stone-600 hover:bg-stone-50'}`}
                     >
                       Google Gemini
                     </button>
                     <button 
                        onClick={() => { setApiProvider('deepseek'); setCustomBaseUrl('https://api.deepseek.com'); }}
                        className={`py-2 text-sm border rounded ${apiProvider === 'deepseek' ? 'bg-stone-800 text-white border-stone-800' : 'text-stone-600 hover:bg-stone-50'}`}
                     >
                       DeepSeek
                     </button>
                     <button 
                        onClick={() => { setApiProvider('custom'); }}
                        className={`py-2 text-sm border rounded ${apiProvider === 'custom' ? 'bg-stone-800 text-white border-stone-800' : 'text-stone-600 hover:bg-stone-50'}`}
                     >
                       自定义
                     </button>
                   </div>
                   <p className="text-xs text-stone-400 mt-1">
                     {apiProvider === 'gemini' && "Google 官方模型。"}
                     {apiProvider === 'deepseek' && "深度求索官方模型 (或兼容 OpenAI 格式)。"}
                     {apiProvider === 'custom' && "兼容 OpenAI 格式的接口 (如 Moonshot, Qwen 等)。"}
                   </p>
                 </div>

                 {/* Base URL (Only for custom/deepseek) */}
                 {apiProvider !== 'gemini' && (
                    <div>
                      <label className="block text-sm font-bold text-stone-700 mb-1">API Base URL</label>
                      <input 
                        type="text" 
                        value={customBaseUrl}
                        onChange={(e) => setCustomBaseUrl(e.target.value)}
                        placeholder="https://api.deepseek.com"
                        className="w-full border border-stone-300 rounded px-3 py-2 text-sm"
                      />
                    </div>
                 )}

                 {/* API Key Input */}
                 <div>
                   <label className="block text-sm font-bold text-stone-700 mb-1">API Key</label>
                   <input 
                      type="password" 
                      value={customKey}
                      onChange={(e) => setCustomKey(e.target.value)}
                      placeholder={envKeyInfo.key ? "已通过 Vercel 环境变量配置 (可在此覆盖)" : "在此输入 Key (sk-xxxx...)"}
                      className="w-full border border-stone-300 rounded px-3 py-2 text-sm font-mono"
                   />
                   <p className="text-xs text-stone-400 mt-1">Key 仅保存在当前浏览器页面中，刷新后需重新输入 (除非配置环境变量)。</p>
                 </div>

                 {/* Debug Info */}
                 <div className="bg-stone-50 p-3 rounded border border-stone-100 text-xs text-stone-500">
                    <p><strong>环境变量检测:</strong> {envKeyInfo.source !== "None" ? `✅ 成功加载 (${envKeyInfo.source})` : "❌ 未检测到 (请使用手动输入)"}</p>
                    <p className="mt-1"><strong>当前模式:</strong> {apiProvider}</p>
                    {lastErrorDetail && (
                       <div className="mt-2 text-red-500 border-t pt-2 border-stone-200">
                         <strong>最近错误:</strong> {lastErrorDetail.message || JSON.stringify(lastErrorDetail)}
                       </div>
                    )}
                 </div>
              </div>

              <div className="mt-6 text-right">
                <button 
                  onClick={() => setShowSettings(false)}
                  className="bg-stone-800 text-white px-6 py-2 rounded text-sm hover:bg-stone-700"
                >
                  保存并关闭
                </button>
              </div>
           </div>
        </div>
      )}

      <style>{`
        .a4-page {
          width: 210mm;
          min-height: 297mm;
          margin: 0 auto;
          box-sizing: border-box;
          background-color: white;
        }
        @media (max-width: 1000px) {
            .a4-page {
                transform: scale(0.7);
                transform-origin: top center;
                margin-bottom: -30%; 
            }
        }
        @media (max-width: 600px) {
            .a4-page {
                transform: scale(0.45);
                transform-origin: top center;
                 margin-bottom: -150%; 
            }
        }
        @media print {
          @page { size: A4; margin: 0; }
          body { background-color: white; padding: 0; margin: 0; }
          .no-print { display: none !important; }
          .no-print-bg {
            background: none !important; padding: 0 !important; margin: 0 !important;
            border-radius: 0 !important; overflow: visible !important;
            display: block !important; width: 100% !important; height: 100% !important;
          }
          .a4-page {
            width: 100%; height: 100%; box-shadow: none !important;
            margin: 0 !important; transform: none !important; page-break-after: always;
          }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>
    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(<App />);
