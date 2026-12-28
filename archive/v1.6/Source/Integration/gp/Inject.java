import jdk.internal.org.objectweb.asm.*;
import jdk.internal.org.objectweb.asm.tree.*;
import java.nio.file.*;
import static jdk.internal.org.objectweb.asm.Opcodes.*;

/** Guard the original game handlers in-place. Original successful paths keep
 * their own item identities, price policies, chat and interface effects. */
public final class Inject {
    static final String GP="core/game/system/MoneyPouch";
    static final String PLAYER="Lcore/game/node/entity/player/Player;", OFFER="Lcore/game/ge/GrandExchangeOffer;";
    static final String ITEM="Lcore/game/node/item/Item;", BAG="Lcore/game/container/Container;";
    static final String TRADE="Lcore/game/node/entity/player/link/request/trade/TradeModule;";
    static void pass(MethodNode m,String key,String types,int start,int count,boolean result) {
        InsnList a=new InsnList();LabelNode stop=new LabelNode();
        for(int i=0;i<count;i++)a.add(new VarInsnNode(ALOAD,i+start));
        a.add(new MethodInsnNode(INVOKESTATIC,GP,key,"("+types+")Z",false));
        a.add(new JumpInsnNode(IFNE,stop));
        if(result)a.add(new InsnNode(ICONST_0));
        a.add(new InsnNode(result?IRETURN:RETURN));
        a.add(stop);a.add(new FrameNode(F_SAME,0,null,0,null));
        m.instructions.insert(a);
    }
    static void interceptClaim(MethodNode m) {
        InsnList a=new InsnList();LabelNode other=new LabelNode();
        a.add(new VarInsnNode(ALOAD,1));
        a.add(new MethodInsnNode(INVOKEVIRTUAL,"core/game/node/item/Item","getId","()I",false));
        a.add(new IntInsnNode(SIPUSH,995));a.add(new JumpInsnNode(IF_ICMPNE,other));
        for(int i=0;i<3;i++)a.add(new VarInsnNode(ALOAD,i));
        a.add(new MethodInsnNode(INVOKESTATIC,GP,"claim","("+PLAYER+ITEM+OFFER+")Z",false));
        a.add(new InsnNode(IRETURN));a.add(other);a.add(new FrameNode(F_SAME,0,null,0,null));
        m.instructions.insert(a);
    }
    public static void main(String[] argv)throws Exception{
        for(int i=1;i<argv.length;i++){
            Path p=Path.of(argv[0],argv[i]+".class");
            ClassReader cr=new ClassReader(Files.readAllBytes(p));
            ClassNode c=new ClassNode();cr.accept(c,0);
            int n=0;
            for(MethodNode m:c.methods){
                if(c.name.endsWith("/Container")&&m.name.equals("add")&&m.desc.equals("("+ITEM+"ZI)Z")){
                    pass(m,"addAllowed",BAG+ITEM,0,2,true);n++;
                }else if(c.name.endsWith("/TradeModule")&&m.name.equals("nextStage")){
                    pass(m,"trade",TRADE,0,1,false);n++;
                }else if(c.name.endsWith("/GrandExchange$Companion")&&m.name.equals("exchange")){
                    pass(m,"exchange",OFFER+OFFER,1,2,false);n++;
                }else if(c.name.endsWith("/StockMarket")&&m.name.equals("abortOffer")){
                    pass(m,"safeAbort",PLAYER+OFFER,1,2,false);n++;
                }else if(c.name.endsWith("/StockMarket$Companion")&&m.name.equals("claim27")){
                    interceptClaim(m);n++;
                }
            }
            if(n!=1)throw new IllegalStateException(c.name+": "+n+" injection sites");
            ClassWriter cw=new ClassWriter(cr,ClassWriter.COMPUTE_MAXS);
            c.accept(cw);Files.write(p,cw.toByteArray());
        }
    }
}
